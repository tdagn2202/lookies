import * as FileSystem from 'expo-file-system/legacy';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { formatDateKey } from '@/features/mood-locket/date';
import { type CreateMoodEntryInput, type CreateMoodEntryResult, type MoodEntry } from '@/features/mood-locket/types';
import { supabase } from '@/lib/supabase';
import { useProfile } from '@/providers/profile-provider';

type MoodLocketContextValue = {
  entries: MoodEntry[];
  isHydrating: boolean;
  isSubmitting: boolean;
  addCapturedEntry: (input: CreateMoodEntryInput) => Promise<CreateMoodEntryResult>;
  refreshEntries: () => Promise<void>;
};

type MoodEntryRow = {
  id: string;
  entry_date: string;
  image_url: string;
  image_path: string;
  mood: string;
  note: string;
  created_at: string;
};

const MOOD_ENTRIES_TABLE = 'mood_entries';
const MOOD_ENTRIES_BUCKET = 'mood-entries';

const MoodLocketContext = createContext<MoodLocketContextValue | null>(null);

function mapSupabaseError(message: string) {
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes('bucket not found')) {
    return 'Bucket mood-entries chưa được tạo trên Supabase.';
  }

  if (normalizedMessage.includes('relation') && normalizedMessage.includes('mood_entries')) {
    return 'Bảng mood_entries chưa được tạo trên Supabase.';
  }

  if (normalizedMessage.includes('row-level security')) {
    return 'Policy Supabase hiện chưa cho phép thao tác với dữ liệu cảm xúc.';
  }

  if (normalizedMessage.includes('network')) {
    return 'Kết nối mạng đang có vấn đề. Vui lòng thử lại.';
  }

  return 'Có lỗi xảy ra khi lưu dữ liệu cảm xúc. Vui lòng thử lại.';
}

function mapMoodEntryRow(row: MoodEntryRow): MoodEntry {
  return {
    id: row.id,
    date: row.entry_date,
    imageUri: row.image_url,
    mood: row.mood,
    note: row.note,
    createdAt: row.created_at,
  };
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

async function getCurrentUserId() {
  const { data, error } = await withTimeout(
    supabase.auth.getSession(),
    10000,
    'Không thể xác thực phiên đăng nhập hiện tại.'
  );

  if (error) {
    return { error: mapSupabaseError(error.message) };
  }

  const userId = data.session?.user.id;

  if (!userId) {
    return { error: 'Bạn cần đăng nhập để lưu khoảnh khắc.' };
  }

  return { userId };
}

async function fetchEntriesForUser(userId: string) {
  const { data, error } = await withTimeout(
    supabase
      .from(MOOD_ENTRIES_TABLE)
      .select('id, entry_date, image_url, image_path, mood, note, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    15000,
    'Tải dữ liệu cảm xúc quá lâu. Vui lòng thử lại.'
  );

  if (error) {
    return { error: mapSupabaseError(error.message) };
  }

  return { entries: (data ?? []).map((row) => mapMoodEntryRow(row as MoodEntryRow)) };
}

async function uploadMoodEntryImage(userId: string, entryDate: string, imageUri: string) {
  const extension = inferFileExtension(imageUri);
  const contentType = extension === 'jpg' ? 'image/jpeg' : `image/${extension}`;
  const filePath = `${userId}/${entryDate}/${Date.now()}.${extension}`;
  let base64: string;

  try {
    base64 = await withTimeout(
      FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      }),
      15000,
      'Đọc ảnh quá lâu. Vui lòng thử lại.'
    );
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Không thể đọc ảnh đã chọn.',
    };
  }

  let fileBuffer: ArrayBuffer;

  try {
    fileBuffer = decodeBase64(base64);
  } catch {
    return { error: 'Không thể xử lý ảnh đã chọn.' };
  }

  const { error } = await withTimeout(
    supabase.storage.from(MOOD_ENTRIES_BUCKET).upload(filePath, fileBuffer, {
      upsert: false,
      contentType,
    }),
    20000,
    'Upload ảnh quá lâu. Vui lòng kiểm tra mạng hoặc Supabase Storage.'
  );

  if (error) {
    return { error: mapSupabaseError(error.message) };
  }

  const { data } = supabase.storage.from(MOOD_ENTRIES_BUCKET).getPublicUrl(filePath);

  return {
    imagePath: filePath,
    imageUrl: data.publicUrl,
  };
}

export function MoodLocketProvider({ children }: React.PropsWithChildren) {
  const { isHydrating: isProfileHydrating, profile } = useProfile();
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isHydrating, setIsHydrating] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const refreshEntries = useCallback(async () => {
    if (isProfileHydrating) {
      setIsHydrating(true);
      return;
    }

    if (profile.sessionState !== 'signed_in') {
      setEntries([]);
      setIsHydrating(false);
      return;
    }

    setIsHydrating(true);

    const currentUser = await getCurrentUserId();

    if (currentUser.error) {
      console.log('[mood-locket] refreshEntries:error', { error: currentUser.error });
      setEntries([]);
      setIsHydrating(false);
      return;
    }

    const result = await fetchEntriesForUser(currentUser.userId);

    if (result.error) {
      console.log('[mood-locket] refreshEntries:error', { error: result.error });
      setEntries([]);
    } else {
      setEntries(result.entries);
    }

    setIsHydrating(false);
  }, [isProfileHydrating, profile.sessionState]);

  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      if (isProfileHydrating) {
        setIsHydrating(true);
        return;
      }

      if (profile.sessionState !== 'signed_in') {
        if (!cancelled) {
          setEntries([]);
          setIsHydrating(false);
        }
        return;
      }

      if (!cancelled) {
        setIsHydrating(true);
      }

      const currentUser = await getCurrentUserId();

      if (cancelled) {
        return;
      }

      if (currentUser.error) {
        console.log('[mood-locket] hydrate:error', { error: currentUser.error });
        setEntries([]);
        setIsHydrating(false);
        return;
      }

      const result = await fetchEntriesForUser(currentUser.userId);

      if (cancelled) {
        return;
      }

      if (result.error) {
        console.log('[mood-locket] hydrate:error', { error: result.error });
        setEntries([]);
      } else {
        setEntries(result.entries);
      }

      setIsHydrating(false);
    };

    void hydrate();

    return () => {
      cancelled = true;
    };
  }, [isProfileHydrating, profile.sessionState]);

  const value = useMemo<MoodLocketContextValue>(
    () => ({
      entries,
      isHydrating,
      isSubmitting,
      refreshEntries,
      addCapturedEntry: async (input) => {
        if (profile.sessionState !== 'signed_in') {
          return { error: 'Bạn cần đăng nhập để lưu khoảnh khắc này.' };
        }

        if (isSubmitting) {
          return { error: 'Đang xử lý khoảnh khắc trước đó. Vui lòng chờ một chút.' };
        }

        setIsSubmitting(true);

        try {
          const currentUser = await getCurrentUserId();

          if (currentUser.error) {
            return { error: currentUser.error };
          }

          const entryDate = formatDateKey(new Date());
          const uploadedImage = await uploadMoodEntryImage(currentUser.userId, entryDate, input.imageUri);

          if (uploadedImage.error) {
            return { error: uploadedImage.error };
          }

          const insertPayload = {
            user_id: currentUser.userId,
            entry_date: entryDate,
            image_url: uploadedImage.imageUrl,
            image_path: uploadedImage.imagePath,
            mood: input.mood.trim(),
            note: input.note.trim(),
          };

          const { data, error } = await withTimeout(
            supabase
              .from(MOOD_ENTRIES_TABLE)
              .insert(insertPayload)
              .select('id, entry_date, image_url, image_path, mood, note, created_at')
              .single(),
            15000,
            'Lưu khoảnh khắc quá lâu. Vui lòng thử lại.'
          );

          if (error) {
            void supabase.storage.from(MOOD_ENTRIES_BUCKET).remove([uploadedImage.imagePath]);
            return { error: mapSupabaseError(error.message) };
          }

          const nextEntry = mapMoodEntryRow(data as MoodEntryRow);
          setEntries((currentEntries) => [nextEntry, ...currentEntries]);
          return { entry: nextEntry };
        } catch (error) {
          return {
            error: error instanceof Error ? error.message : 'Không thể lưu khoảnh khắc lúc này.',
          };
        } finally {
          setIsSubmitting(false);
        }
      },
    }),
    [entries, isHydrating, isSubmitting, profile.sessionState, refreshEntries]
  );

  return <MoodLocketContext.Provider value={value}>{children}</MoodLocketContext.Provider>;
}

export function useMoodLocket() {
  const context = useContext(MoodLocketContext);

  if (!context) {
    throw new Error('useMoodLocket must be used inside MoodLocketProvider');
  }

  return context;
}
