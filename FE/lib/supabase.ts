import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables.');
}

type StorageValue = string | null;
type SupabaseStorage = {
  getItem: (key: string) => Promise<StorageValue>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

let hasWarnedAboutNativeStorage = false;

function warnNativeStorageUnavailable(error: unknown) {
  if (hasWarnedAboutNativeStorage || !__DEV__) {
    return;
  }

  hasWarnedAboutNativeStorage = true;
  console.warn(
    'Supabase auth persistence is unavailable because native AsyncStorage is missing. Session will not survive a reload until the runtime includes the AsyncStorage native module.',
    error
  );
}

const webStorage: SupabaseStorage = {
  async getItem(key) {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      return window.localStorage.getItem(key);
    }

    return null;
  },
  async setItem(key, value) {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  },
  async removeItem(key) {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.removeItem(key);
    }
  },
};

const nativeStorage: SupabaseStorage = {
  async getItem(key) {
    if (Platform.OS === 'web') {
      return webStorage.getItem(key);
    }

    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      warnNativeStorageUnavailable(error);
      return null;
    }
  },
  async setItem(key, value) {
    if (Platform.OS === 'web') {
      await webStorage.setItem(key, value);
      return;
    }

    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      warnNativeStorageUnavailable(error);
    }
  },
  async removeItem(key) {
    if (Platform.OS === 'web') {
      await webStorage.removeItem(key);
      return;
    }

    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      warnNativeStorageUnavailable(error);
    }
  },
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: nativeStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
