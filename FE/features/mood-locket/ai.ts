import * as FileSystem from 'expo-file-system/legacy';

export type EmotionPredictionResult = {
  mood?: string;
  confidence?: number;
  error?: string;
};

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, timeoutMessage: string) {
  let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

  const timeoutPromise = new Promise<T>((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
    }
  });
}

function normalizePredictionResponse(payload: unknown): EmotionPredictionResult {
  if (typeof payload === 'string' && payload.trim().length > 0) {
    return { mood: payload.trim() };
  }

  if (!payload || typeof payload !== 'object') {
    return { error: 'Phản hồi AI không hợp lệ.' };
  }

  const candidate = payload as Record<string, unknown>;
  const moodCandidate = [candidate.mood, candidate.label, candidate.prediction, candidate.emotion].find(
    (value) => typeof value === 'string' && value.trim().length > 0
  );
  const confidenceCandidate = [candidate.confidence, candidate.score, candidate.probability].find(
    (value) => typeof value === 'number'
  );

  if (typeof moodCandidate !== 'string') {
    return { error: 'AI chưa trả về nhãn cảm xúc khả dụng.' };
  }

  return {
    mood: moodCandidate.trim(),
    confidence: typeof confidenceCandidate === 'number' ? confidenceCandidate : undefined,
  };
}

export async function predictEmotion(imageUri: string): Promise<EmotionPredictionResult> {
  const endpoint = process.env.EXPO_PUBLIC_EMOTION_API_URL?.trim();

  if (!endpoint) {
    return { error: 'Chưa cấu hình EXPO_PUBLIC_EMOTION_API_URL cho dịch vụ AI.' };
  }

  try {
    const imageBase64 = await withTimeout(
      FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      }),
      15000,
      'Đọc ảnh để phân tích AI quá lâu.'
    );

    const response = await withTimeout(
      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageBase64,
        }),
      }),
      20000,
      'AI phân tích ảnh quá lâu. Vui lòng thử lại.'
    );

    if (!response.ok) {
      return { error: 'Dịch vụ AI hiện chưa phản hồi thành công.' };
    }

    const payload = await response.json();
    return normalizePredictionResponse(payload);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : 'Không thể kết nối tới dịch vụ AI.',
    };
  }
}
