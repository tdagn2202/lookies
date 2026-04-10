export type SessionState = 'guest' | 'signed_in';

export type UserProfile = {
  displayName: string;
  avatarUri: string | null;
  birthday: string;
  sessionState: SessionState;
};

export type UpdateProfileInput = {
  displayName: string;
  avatarUri: string | null;
  birthday: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type LoginResult = {
  error?: string;
};

export type RegisterResult = {
  error?: string;
  needsEmailConfirmation?: boolean;
};

export type UpdateProfileResult = {
  error?: string;
};
