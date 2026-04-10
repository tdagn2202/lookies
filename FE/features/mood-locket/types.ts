export const PRESET_MOODS = ['Bình yên', 'Rạng rỡ', 'Suy tư', 'Mệt nhẹ', 'Tò mò'] as const;

export type MoodLabel = (typeof PRESET_MOODS)[number];

export type MoodEntry = {
  id: string;
  date: string;
  imageUri: string;
  mood: string;
  note: string;
  createdAt: string;
};

export type CreateMoodEntryInput = {
  imageUri: string;
  mood: string;
  note: string;
};

export type CreateMoodEntryResult = {
  entry?: MoodEntry;
  error?: string;
};

export type EmotionPredictionStatus = 'idle' | 'loading' | 'success' | 'error';
