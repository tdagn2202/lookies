import { type User } from '@supabase/supabase-js';
import * as FileSystem from 'expo-file-system/legacy';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
  type LoginInput,
  type LoginResult,
  type RegisterInput,
  type RegisterResult,
  type UpdateProfileResult,
  type UpdateProfileInput,
  type UserProfile,
} from '@/features/profile/types';
import { supabase } from '@/lib/supabase';

type ProfileContextValue = {
  isHydrating: boolean;
  profile: UserProfile;
  login: (input: LoginInput) => Promise<LoginResult | void>;
  register: (input: RegisterInput) => Promise<RegisterResult | void>;
  updateProfile: (input: UpdateProfileInput) => Promise<UpdateProfileResult | void>;
  logout: () => Promise<void>;
};

const GUEST_PROFILE: UserProfile = {
  displayName: 'Khách',
  avatarUri: null,
  birthday: '',
  sessionState: 'guest',
};

const PROFILE_TABLE = 'profiles';
const AVATAR_BUCKET = 'avatars';

type PersistedProfileRow = {
  display_name: string | null;
  avatar_url: string | null;
  birthday: string | null;
};

function mapSupabaseError(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa đúng.';
  }

  if (normalizedMessage.includes('email not confirmed')) {
    return 'Email của bạn chưa được xác nhận. Hãy kiểm tra hộp thư rồi thử lại.';
  }

  if (normalizedMessage.includes('user already registered')) {
    return 'Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.';
  }

  if (normalizedMessage.includes('password should be at least')) {
    return 'Mật khẩu cần có ít nhất 6 ký tự.';
  }

  if (normalizedMessage.includes('unable to validate email address')) {
    return 'Email chưa đúng định dạng.';
  }

  if (normalizedMessage.includes('signup is disabled')) {
    return 'Đăng ký tài khoản hiện đang tạm tắt trên hệ thống.';
  }

  if (normalizedMessage.includes('bucket not found')) {
    return 'Bucket avatar chưa được tạo trên Supabase.';
  }

  if (normalizedMessage.includes('relation') && normalizedMessage.includes('profiles')) {
    return 'Bảng profiles chưa được tạo trên Supabase.';
  }

  return 'Có lỗi xảy ra khi kết nối Supabase. Vui lòng thử lại.';
}

function createProfileFromUser(
  user: User,
  persistedProfile?: PersistedProfileRow | null,
  previousProfile?: UserProfile
): UserProfile {
  const metadataDisplayName =
    typeof user.user_metadata.displayName === 'string' ? user.user_metadata.displayName.trim() : '';
  const fallbackName = user.email?.split('@')[0]?.trim() ?? 'Bạn';

  return {
    displayName: persistedProfile?.display_name?.trim() || metadataDisplayName || fallbackName,
    avatarUri: persistedProfile?.avatar_url ?? previousProfile?.avatarUri ?? null,
    birthday: persistedProfile?.birthday ?? previousProfile?.birthday ?? '',
    sessionState: 'signed_in',
  };
}

async function fetchPersistedProfile(userId: string) {
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .select('display_name, avatar_url, birthday')
    .eq('id', userId)
    .maybeSingle<PersistedProfileRow>();

  if (error) {
    return { error: mapSupabaseError(error.message) };
  }

  return { data };
}

function logProfileStep(step: string, details?: Record<string, unknown>) {
  console.log(`[profile] ${step}`, details ?? {});
}

function inferFileExtension(uri: string) {
  const sanitizedUri = uri.split('?')[0] ?? uri;
  const rawExtension = sanitizedUri.split('.').pop()?.toLowerCase();

  if (!rawExtension || rawExtension.length > 5) {
    return 'jpg';
  }

  if (rawExtension === 'jpeg') {
    return 'jpg';
  }

  return rawExtension;
}

function decodeBase64(base64: string) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let cleanedBase64 = base64.replace(/[^A-Za-z0-9+/=]/g, '');

  while (cleanedBase64.length % 4 !== 0) {
    cleanedBase64 += '=';
  }

  const output: number[] = [];
  let index = 0;

  while (index < cleanedBase64.length) {
    const encoded1 = chars.indexOf(cleanedBase64[index++]);
    const encoded2 = chars.indexOf(cleanedBase64[index++]);
    const encoded3 = chars.indexOf(cleanedBase64[index++]);
    const encoded4 = chars.indexOf(cleanedBase64[index++]);

    const byte1 = (encoded1 << 2) | (encoded2 >> 4);
    const byte2 = ((encoded2 & 15) << 4) | (encoded3 >> 2);
    const byte3 = ((encoded3 & 3) << 6) | encoded4;

    output.push(byte1);

    if (encoded3 !== 64) {
      output.push(byte2);
    }

    if (encoded4 !== 64) {
      output.push(byte3);
    }
  }

  return new Uint8Array(output).buffer;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, timeoutMessage: string) {
  let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

  const timeoutPromise = new Promise<T>((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
    }
  }
}

async function uploadAvatar(userId: string, avatarUri: string) {
  logProfileStep('uploadAvatar:start', { userId, avatarUri });
  const extension = inferFileExtension(avatarUri);
  const contentType = extension === 'jpg' ? 'image/jpeg' : `image/${extension}`;
  const filePath = `${userId}/avatar.${extension}`;
  let base64: string;

  try {
    logProfileStep('uploadAvatar:read-file');
    base64 = await withTimeout(
      FileSystem.readAsStringAsync(avatarUri, {
        encoding: FileSystem.EncodingType.Base64,
      }),
      15000,
      'Đọc ảnh đại diện quá lâu. Vui lòng thử lại.'
    );
  } catch (error) {
    logProfileStep('uploadAvatar:read-file:error', {
      error: error instanceof Error ? error.message : String(error),
    });
    return {
      error: error instanceof Error ? error.message : 'Không thể đọc ảnh đại diện đã chọn.',
    };
  }

  let fileBuffer: ArrayBuffer;

  try {
    fileBuffer = decodeBase64(base64);
  } catch {
    logProfileStep('uploadAvatar:decode:error');
    return { error: 'Không thể xử lý ảnh đại diện đã chọn.' };
  }

  let uploadError: { message: string } | null = null;

  try {
    logProfileStep('uploadAvatar:storage-upload', { filePath, contentType });
    const { error } = await withTimeout(
      supabase.storage.from(AVATAR_BUCKET).upload(filePath, fileBuffer, {
        upsert: true,
        contentType,
      }),
      20000,
      'Upload ảnh đại diện quá lâu. Kiểm tra mạng hoặc cấu hình Supabase Storage.'
    );

    uploadError = error;
  } catch (error) {
    logProfileStep('uploadAvatar:storage-upload:error', {
      error: error instanceof Error ? error.message : String(error),
    });
    return {
      error: error instanceof Error ? error.message : 'Không thể upload ảnh đại diện lên Supabase.',
    };
  }

  if (uploadError) {
    logProfileStep('uploadAvatar:storage-upload:error-response', { error: uploadError.message });
    return { error: mapSupabaseError(uploadError.message) };
  }

  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);
  logProfileStep('uploadAvatar:success', { publicUrl: data.publicUrl });

  return { publicUrl: data.publicUrl };
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: React.PropsWithChildren) {
  const [profile, setProfile] = useState<UserProfile>(GUEST_PROFILE);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!isMounted) {
          return;
        }

        if (!error && data.session?.user) {
          const persistedProfile = await fetchPersistedProfile(data.session.user.id);

          if (!isMounted) {
            return;
          }

          setProfile((previousProfile) =>
            createProfileFromUser(data.session.user, persistedProfile.data, previousProfile)
          );
        } else {
          setProfile(GUEST_PROFILE);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsHydrating(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!isMounted) {
        return;
      }

      if (session?.user) {
        const persistedProfile = await fetchPersistedProfile(session.user.id);

        if (!isMounted) {
          return;
        }

        setProfile((previousProfile) =>
          createProfileFromUser(session.user, persistedProfile.data, previousProfile)
        );
      } else {
        setProfile(GUEST_PROFILE);
      }

      setIsHydrating(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      isHydrating,
      profile,
      login: async ({ email, password }) => {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          return { error: mapSupabaseError(error.message) };
        }
      },
      register: async ({ displayName, email, password, confirmPassword: _confirmPassword }) => {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              displayName: displayName.trim(),
            },
          },
        });

        if (error) {
          return { error: mapSupabaseError(error.message) };
        }

        if (!data.session) {
          return { needsEmailConfirmation: true };
        }
      },
      updateProfile: async (input) => {
        logProfileStep('updateProfile:start', {
          hasAvatar: Boolean(input.avatarUri),
          birthday: input.birthday,
          displayName: input.displayName,
          sessionState: profile.sessionState,
        });
        const normalizedInput = {
          displayName: input.displayName.trim(),
          avatarUri: input.avatarUri,
          birthday: input.birthday.trim(),
        };

        if (profile.sessionState === 'guest') {
          setProfile({
            ...normalizedInput,
            sessionState: 'guest',
          });
          logProfileStep('updateProfile:guest-local-only');
          return;
        }

        const { data: userData, error: userError } = await withTimeout(
          supabase.auth.getUser(),
          10000,
          'Không thể xác thực người dùng hiện tại. Vui lòng thử lại.'
        );

        if (userError || !userData.user) {
          logProfileStep('updateProfile:getUser:error', {
            error: userError?.message ?? 'No authenticated user',
          });
          return {
            error: userError ? mapSupabaseError(userError.message) : 'Không tìm thấy người dùng hiện tại.',
          };
        }

        let persistedAvatarUrl: string | null = profile.avatarUri;

        if (normalizedInput.avatarUri === null) {
          persistedAvatarUrl = null;
        } else if (normalizedInput.avatarUri !== profile.avatarUri) {
          const uploadResult = await uploadAvatar(userData.user.id, normalizedInput.avatarUri);

          if (uploadResult.error) {
            return { error: uploadResult.error };
          }

          persistedAvatarUrl = uploadResult.publicUrl ?? null;
        }

        let profileUpsertResult;

        try {
          logProfileStep('updateProfile:profiles-upsert', {
            userId: userData.user.id,
            displayName: normalizedInput.displayName,
            hasAvatarUrl: Boolean(persistedAvatarUrl),
            birthday: normalizedInput.birthday || null,
          });
          profileUpsertResult = await withTimeout(
            supabase.from(PROFILE_TABLE).upsert({
              id: userData.user.id,
              display_name: normalizedInput.displayName,
              avatar_url: persistedAvatarUrl,
              birthday: normalizedInput.birthday || null,
            }),
            15000,
            'Lưu dữ liệu hồ sơ quá lâu. Vui lòng thử lại.'
          );
        } catch (error) {
          logProfileStep('updateProfile:profiles-upsert:error', {
            error: error instanceof Error ? error.message : String(error),
          });
          return {
            error: error instanceof Error ? error.message : 'Không thể lưu hồ sơ lúc này.',
          };
        }

        const { error: profileError } = profileUpsertResult;

        if (profileError) {
          logProfileStep('updateProfile:profiles-upsert:error-response', { error: profileError.message });
          return { error: mapSupabaseError(profileError.message) };
        }

        setProfile((previousProfile) => ({
          ...createProfileFromUser(
            userData.user,
            {
              display_name: normalizedInput.displayName,
              avatar_url: persistedAvatarUrl,
              birthday: normalizedInput.birthday || null,
            },
            previousProfile
          ),
          avatarUri: persistedAvatarUrl,
          birthday: normalizedInput.birthday,
        }));
        logProfileStep('updateProfile:success', {
          avatarUri: persistedAvatarUrl,
          birthday: normalizedInput.birthday,
        });
      },
      logout: async () => {
        await supabase.auth.signOut();
        setProfile(GUEST_PROFILE);
      },
    }),
    [isHydrating, profile]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error('useProfile must be used inside ProfileProvider');
  }

  return context;
}
