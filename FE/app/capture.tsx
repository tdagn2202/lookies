import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { GlassView } from 'expo-glass-effect';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { predictEmotion, type EmotionPredictionResult } from '@/features/mood-locket/ai';
import { type EmotionPredictionStatus, PRESET_MOODS } from '@/features/mood-locket/types';
import { useMoodLocket } from '@/providers/mood-locket-provider';

type CaptureStep = 'capture' | 'analyzing' | 'mood' | 'note';

export default function CaptureScreen() {
  const router = useRouter();
  const cameraRef = useRef<CameraView | null>(null);
  const predictionRequestIdRef = useRef(0);
  const scanProgress = useRef(new Animated.Value(0)).current;
  const { addCapturedEntry, isSubmitting } = useMoodLocket();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('front');
  const [isBusy, setIsBusy] = useState(false);
  const [step, setStep] = useState<CaptureStep>('capture');
  const [capturedImageUri, setCapturedImageUri] = useState('');
  const [selectedMood, setSelectedMood] = useState('');
  const [customMood, setCustomMood] = useState('');
  const [note, setNote] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [predictionStatus, setPredictionStatus] = useState<EmotionPredictionStatus>('idle');
  const [aiSuggestedMood, setAiSuggestedMood] = useState('');
  const [aiConfidence, setAiConfidence] = useState<number | undefined>(undefined);
  const [aiPredictionError, setAiPredictionError] = useState('');
  const [hasAcceptedAiSuggestion, setHasAcceptedAiSuggestion] = useState(false);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    if (step !== 'analyzing') {
      scanProgress.stopAnimation();
      scanProgress.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanProgress, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scanProgress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();

    return () => {
      loop.stop();
      scanProgress.stopAnimation();
      scanProgress.setValue(0);
    };
  }, [scanProgress, step]);

  const resolvedMood = customMood.trim() || selectedMood;
  const canGoNext = resolvedMood.trim().length > 0;
  const canSubmit = capturedImageUri.length > 0 && canGoNext && !isBusy && !isSubmitting;
  const cameraReady = permission?.granted;
  const aiSuggestedMoodIsPreset = PRESET_MOODS.includes(aiSuggestedMood as (typeof PRESET_MOODS)[number]);
  const scanningTranslateY = scanProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-260, 260],
  });
  const close = () => router.dismissTo('/');

  const resetPredictionState = () => {
    predictionRequestIdRef.current += 1;
    setPredictionStatus('idle');
    setAiSuggestedMood('');
    setAiConfidence(undefined);
    setAiPredictionError('');
    setHasAcceptedAiSuggestion(false);
  };

  const applySuggestedMood = (predictionMood: string) => {
    setSubmitError('');
    setHasAcceptedAiSuggestion(true);

    if (PRESET_MOODS.includes(predictionMood as (typeof PRESET_MOODS)[number])) {
      setSelectedMood(predictionMood);
      setCustomMood('');
      return;
    }

    setSelectedMood('');
    setCustomMood(predictionMood);
  };

  const analyzeCapturedImage = async (imageUri: string) => {
    const requestId = predictionRequestIdRef.current + 1;
    predictionRequestIdRef.current = requestId;
    setPredictionStatus('loading');
    setAiSuggestedMood('');
    setAiConfidence(undefined);
    setAiPredictionError('');
    setHasAcceptedAiSuggestion(false);
    setStep('analyzing');

    const result: EmotionPredictionResult = await predictEmotion(imageUri);

    if (predictionRequestIdRef.current !== requestId) {
      return;
    }

    if (result.error || !result.mood) {
      setPredictionStatus('error');
      setAiPredictionError(result.error ?? 'AI chưa thể gợi ý cảm xúc cho ảnh này.');
      setStep('mood');
      return;
    }

    setPredictionStatus('success');
    setAiSuggestedMood(result.mood);
    setAiConfidence(result.confidence);
    setStep('mood');
  };

  const handlePickedImage = async (imageUri: string) => {
    setSubmitError('');
    setSelectedMood('');
    setCustomMood('');
    setNote('');
    setCapturedImageUri(imageUri);
    resetPredictionState();
    await analyzeCapturedImage(imageUri);
  };

  const handleCapture = async () => {
    if (!cameraRef.current || isBusy || step !== 'capture') {
      return;
    }

    setIsBusy(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        skipProcessing: true,
      });

      if (photo?.uri) {
        await handlePickedImage(photo.uri);
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handlePickFromLibrary = async () => {
    if (isBusy || step !== 'capture') {
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      await handlePickedImage(result.assets[0].uri);
    }
  };

  const handlePresetMoodPress = (mood: string) => {
    setSubmitError('');
    setSelectedMood(mood);
    setCustomMood('');
    setHasAcceptedAiSuggestion(false);
  };

  const handleCustomMoodChange = (value: string) => {
    setSubmitError('');
    setCustomMood(value);
    setHasAcceptedAiSuggestion(false);

    if (value.trim().length > 0) {
      setSelectedMood('');
    }
  };

  const handleSubmit = async () => {
    if (!canSubmit) {
      return;
    }

    setSubmitError('');

    const result = await addCapturedEntry({
      imageUri: capturedImageUri,
      mood: resolvedMood.trim(),
      note: note.trim(),
    });

    if (result.error) {
      setSubmitError(result.error);
      return;
    }

    close();
  };

  const renderAnalyzingStep = () => (
    <ScrollView
      contentContainerStyle={styles.editorScrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <View style={styles.editorCard}>
        <View style={styles.scanPreviewWrap}>
          <Image source={{ uri: capturedImageUri }} style={styles.editorPreview} contentFit="cover" />
          <View style={styles.scanOverlay}>
            <View style={styles.scanScrim} />
            <Animated.View
              pointerEvents="none"
              style={[
                styles.scanBand,
                {
                  transform: [{ translateY: scanningTranslateY }],
                },
              ]}
            />
          </View>
          <View style={styles.scanBadge}>
            <Ionicons name="sparkles-outline" size={14} color="#9DD0FF" />
            <Text style={styles.scanBadgeText}>AI scanning</Text>
          </View>
        </View>

        <View style={styles.editorHeader}>
          <Text style={styles.editorEyebrow}>AI mood scan</Text>
          <Text style={styles.editorTitle}>AI đang phân tích cảm xúc từ ảnh của bạn</Text>
          <Text style={styles.editorSubtitle}>
            Bọn mình đang gửi ảnh qua mô hình dự đoán để gợi ý mood phù hợp nhất cho khoảnh khắc này.
          </Text>
        </View>

        <View style={styles.analyzingCard}>
          <ActivityIndicator color="#87BEFF" />
          <Text style={styles.analyzingTitle}>Đang đọc biểu cảm và không khí bức ảnh</Text>
          <Text style={styles.analyzingSubtitle}>
            {predictionStatus === 'loading'
              ? 'Bạn vẫn có thể bỏ qua gợi ý AI và tự chọn cảm xúc thủ công ở bước tiếp theo.'
              : 'AI đang chuẩn bị kết quả dự đoán cho ảnh này.'}
          </Text>
        </View>

        <Pressable
          onPress={() => {
            predictionRequestIdRef.current += 1;
            setPredictionStatus('error');
            setAiPredictionError('Bạn đã bỏ qua gợi ý AI cho ảnh này.');
            setStep('mood');
          }}
          style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Bỏ qua AI và tự chọn mood</Text>
        </Pressable>
      </View>
    </ScrollView>
  );

  const renderEditorStep = () => (
    <ScrollView
      contentContainerStyle={styles.editorScrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <View style={styles.editorCard}>
        <Image source={{ uri: capturedImageUri }} style={styles.editorPreview} contentFit="cover" />

        <View style={styles.editorHeader}>
          <Text style={styles.editorEyebrow}>{step === 'mood' ? 'Bước 1/2' : 'Bước 2/2'}</Text>
          <Text style={styles.editorTitle}>
            {step === 'mood' ? 'Khoảnh khắc này mang cảm xúc gì?' : 'Viết vài dòng cho khoảnh khắc này'}
          </Text>
          <Text style={styles.editorSubtitle}>
            {step === 'mood'
              ? 'Bạn có thể dùng gợi ý AI hoặc tự chỉnh lại nhãn cảm xúc trước khi lưu.'
              : 'Bạn có thể để trống, hoặc ghi lại một điều ngắn gọn để lưu cùng bức ảnh.'}
          </Text>
        </View>

        {step === 'mood' ? (
          <View style={styles.section}>
            {aiSuggestedMood ? (
              <View style={[styles.aiSuggestionCard, hasAcceptedAiSuggestion && styles.aiSuggestionCardAccepted]}>
                <View style={styles.aiSuggestionHeader}>
                  <View style={styles.aiSuggestionBadge}>
                    <Ionicons name="sparkles" size={14} color="#9FD1FF" />
                    <Text style={styles.aiSuggestionBadgeText}>AI nhận dạng cảm xúc</Text>
                  </View>
                  {typeof aiConfidence === 'number' ? (
                    <Text style={styles.aiConfidenceText}>{Math.round(aiConfidence * 100)}%</Text>
                  ) : null}
                </View>

                <Text style={styles.aiSuggestionMood}>{aiSuggestedMood}</Text>
                <Text style={styles.aiSuggestionHint}>
                  {hasAcceptedAiSuggestion
                    ? 'Bạn đang dùng gợi ý AI cho mood này. Vẫn có thể đổi lại bất cứ lúc nào.'
                    : 'Nếu thấy hợp lý, dùng luôn gợi ý này rồi chuyển sang bước ghi chú.'}
                </Text>

                <View style={styles.aiSuggestionActions}>
                  <Pressable onPress={() => applySuggestedMood(aiSuggestedMood)} style={styles.aiPrimaryButton}>
                    <Text style={styles.aiPrimaryButtonText}>Dùng gợi ý này</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setHasAcceptedAiSuggestion(false);
                    }}
                    style={styles.aiSecondaryButton}>
                    <Text style={styles.aiSecondaryButtonText}>Tự chọn lại</Text>
                  </Pressable>
                </View>

                {!aiSuggestedMoodIsPreset ? (
                  <Text style={styles.aiSuggestionMeta}>Mood này sẽ được điền vào ô nhập tay vì không thuộc danh sách preset.</Text>
                ) : null}
              </View>
            ) : null}

            {aiPredictionError && !aiSuggestedMood ? (
              <View style={styles.aiFallbackCard}>
                <Ionicons name="sparkles-outline" size={16} color="#F4B271" />
                <Text style={styles.aiFallbackText}>{aiPredictionError}</Text>
              </View>
            ) : null}

            <View style={styles.moodGrid}>
              {PRESET_MOODS.map((mood) => {
                const isSelected = selectedMood === mood && customMood.trim().length === 0;

                return (
                  <Pressable
                    key={mood}
                    onPress={() => handlePresetMoodPress(mood)}
                    style={[styles.moodChip, isSelected && styles.moodChipSelected]}>
                    <Text style={[styles.moodChipText, isSelected && styles.moodChipTextSelected]}>{mood}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.inputBlock}>
              <Text style={styles.inputLabel}>Hoặc nhập cảm xúc khác</Text>
              <TextInput
                value={customMood}
                onChangeText={handleCustomMoodChange}
                placeholder="Ví dụ: Nhẹ nhõm, phấn khích..."
                placeholderTextColor="#7F7A8F"
                style={styles.textInput}
                maxLength={40}
              />
            </View>

            <Pressable
              onPress={() => {
                setSubmitError('');
                setStep('note');
              }}
              disabled={!canGoNext}
              style={[styles.primaryButton, !canGoNext && styles.primaryButtonDisabled]}>
              <Text style={styles.primaryButtonText}>Tiếp theo</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.section}>
            <View style={styles.selectedMoodBanner}>
              <Text style={styles.selectedMoodLabel}>Cảm xúc đã chọn</Text>
              <Text style={styles.selectedMoodValue}>{resolvedMood}</Text>
            </View>

            <View style={styles.inputBlock}>
              <Text style={styles.inputLabel}>Nhật ký ngắn</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Điều gì khiến bạn muốn giữ lại bức ảnh này?"
                placeholderTextColor="#7F7A8F"
                style={[styles.textInput, styles.noteInput]}
                multiline
                textAlignVertical="top"
                maxLength={180}
              />
            </View>

            {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}

            <View style={styles.footerButtons}>
              <Pressable onPress={() => setStep('mood')} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Quay lại</Text>
              </Pressable>

              <Pressable
                onPress={handleSubmit}
                disabled={!canSubmit}
                style={[styles.primaryButton, styles.submitButton, !canSubmit && styles.primaryButtonDisabled]}>
                {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>Đăng</Text>}
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={close} style={styles.dismissButton}>
          <GlassView
            style={styles.dismissButtonGlass}
            glassEffectStyle="regular"
            isInteractive
            tintColor="rgba(255, 255, 255, 0.12)">
            <Text style={styles.dismissText}>Hủy</Text>
          </GlassView>
        </Pressable>
      </View>

      {step === 'capture' ? (
        <>
          <View style={styles.previewCard}>
            {cameraReady ? (
              <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
            ) : (
              <View style={styles.permissionFallback}>
                <Ionicons name="camera-outline" size={42} color="#D9D4E8" />
                <Text style={styles.fallbackTitle}>Camera chưa sẵn sàng</Text>
                <Text style={styles.fallbackText}>
                  {permission?.canAskAgain
                    ? 'Cấp quyền camera để chụp trực tiếp, hoặc chọn ảnh từ thư viện.'
                    : 'Thiết bị không cấp quyền camera. Bạn vẫn có thể chọn ảnh từ thư viện.'}
                </Text>
                {permission?.canAskAgain ? (
                  <Pressable onPress={requestPermission} style={styles.retryButton}>
                    <Text style={styles.retryButtonText}>Cho phép camera</Text>
                  </Pressable>
                ) : null}
              </View>
            )}

            <Pressable
              onPress={() => setFacing((currentFacing) => (currentFacing === 'front' ? 'back' : 'front'))}
              style={styles.flipButton}>
              <Ionicons name="camera-reverse-outline" size={24} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.actions}>
            <Pressable onPress={handleCapture} style={styles.shutterOuter}>
              <View style={styles.shutterMiddle}>
                <View style={styles.shutterInner} />
              </View>
            </Pressable>

            <Pressable onPress={handlePickFromLibrary} style={styles.libraryButton}>
              <Ionicons name="images-outline" size={23} color="#DF59FF" />
              <Text style={styles.libraryButtonText}>Chọn từ thư viện</Text>
            </Pressable>

            <Pressable onPress={close} style={styles.skipButton}>
              <Text style={styles.skipText}>Bỏ qua ảnh</Text>
            </Pressable>
          </View>
        </>
      ) : step === 'analyzing' ? (
        renderAnalyzingStep()
      ) : (
        renderEditorStep()
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#141316',
    paddingHorizontal: 20,
  },
  topBar: {
    paddingTop: 50,
    alignItems: 'flex-start',
  },
  dismissButton: {
    width: 70,
    height: 50,
    borderRadius: 45,
    overflow: 'hidden',
  },
  dismissButtonGlass: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 45,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(27,26,31,0.2)',
  },
  dismissText: {
    color: '#F5F0FF',
    fontSize: 18,
    fontWeight: '700',
  },
  previewCard: {
    flex: 1,
    marginTop: 28,
    marginBottom: 32,
    borderRadius: 48,
    overflow: 'hidden',
    backgroundColor: '#26242C',
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  permissionFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 12,
  },
  fallbackTitle: {
    color: '#FBF8FF',
    fontSize: 22,
    fontWeight: '800',
  },
  fallbackText: {
    color: '#B9B4C5',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 8,
    backgroundColor: '#2D2B35',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 18,
  },
  retryButtonText: {
    color: '#F3EEFF',
    fontSize: 15,
    fontWeight: '700',
  },
  flipButton: {
    position: 'absolute',
    top: 28,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(20, 19, 22, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  editorScrollContent: {
    flexGrow: 1,
    paddingTop: 18,
    paddingBottom: 28,
  },
  editorCard: {
    backgroundColor: '#1B1A1F',
    borderRadius: 36,
    padding: 18,
    gap: 18,
  },
  scanPreviewWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: '#26242C',
    position: 'relative',
  },
  editorPreview: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 28,
    backgroundColor: '#26242C',
  },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  scanScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(12, 12, 18, 0.22)',
  },
  scanBand: {
    position: 'absolute',
    left: -24,
    right: -24,
    height: 110,
    backgroundColor: 'rgba(123, 183, 255, 0.16)',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(168, 218, 255, 0.6)',
    shadowColor: '#86BFFF',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
  },
  scanBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 20, 28, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  scanBadgeText: {
    color: '#D6ECFF',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  editorHeader: {
    gap: 6,
  },
  editorEyebrow: {
    color: '#82B6FF',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  editorTitle: {
    color: '#FBF8FF',
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 32,
  },
  editorSubtitle: {
    color: '#A9A5B6',
    fontSize: 14,
    lineHeight: 21,
  },
  analyzingCard: {
    borderRadius: 24,
    backgroundColor: '#202735',
    borderWidth: 1,
    borderColor: '#2C4260',
    paddingHorizontal: 18,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 10,
  },
  analyzingTitle: {
    color: '#F7FBFF',
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  analyzingSubtitle: {
    color: '#AAB4C7',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  section: {
    gap: 18,
  },
  aiSuggestionCard: {
    borderRadius: 24,
    backgroundColor: '#202632',
    borderWidth: 1,
    borderColor: '#32455D',
    padding: 16,
    gap: 12,
  },
  aiSuggestionCardAccepted: {
    borderColor: '#74B4FF',
    backgroundColor: '#1C2B3C',
  },
  aiSuggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  aiSuggestionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aiSuggestionBadgeText: {
    color: '#9FD1FF',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  aiConfidenceText: {
    color: '#F1C48B',
    fontSize: 12,
    fontWeight: '800',
  },
  aiSuggestionMood: {
    color: '#FAF8FF',
    fontSize: 22,
    fontWeight: '800',
  },
  aiSuggestionHint: {
    color: '#BFC8D9',
    fontSize: 13,
    lineHeight: 19,
  },
  aiSuggestionActions: {
    flexDirection: 'row',
    gap: 10,
  },
  aiPrimaryButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: '#74B4FF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
  },
  aiPrimaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  aiSecondaryButton: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: '#2A313E',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#3D4C61',
  },
  aiSecondaryButtonText: {
    color: '#D5DFEE',
    fontSize: 14,
    fontWeight: '700',
  },
  aiSuggestionMeta: {
    color: '#8FA2BB',
    fontSize: 12,
    lineHeight: 18,
  },
  aiFallbackCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 20,
    backgroundColor: '#2B2420',
    borderWidth: 1,
    borderColor: '#5A4234',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  aiFallbackText: {
    flex: 1,
    color: '#E8D0B2',
    fontSize: 13,
    lineHeight: 18,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  moodChip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: '#26242E',
    borderWidth: 1,
    borderColor: '#363342',
  },
  moodChipSelected: {
    backgroundColor: '#74B4FF',
    borderColor: '#74B4FF',
  },
  moodChipText: {
    color: '#D7D1E4',
    fontSize: 15,
    fontWeight: '700',
  },
  moodChipTextSelected: {
    color: '#FFFFFF',
  },
  inputBlock: {
    gap: 10,
  },
  inputLabel: {
    color: '#E6E0F2',
    fontSize: 14,
    fontWeight: '700',
  },
  textInput: {
    borderRadius: 20,
    backgroundColor: '#26242E',
    borderWidth: 1,
    borderColor: '#363342',
    paddingHorizontal: 16,
    paddingVertical: 15,
    color: '#FBF8FF',
    fontSize: 15,
  },
  noteInput: {
    minHeight: 140,
  },
  selectedMoodBanner: {
    backgroundColor: '#242B39',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  selectedMoodLabel: {
    color: '#9BB8DF',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  selectedMoodValue: {
    color: '#F7FBFF',
    fontSize: 18,
    fontWeight: '800',
  },
  footerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  submitError: {
    color: '#FFABB5',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: '#26242E',
    borderWidth: 1,
    borderColor: '#3A3646',
  },
  secondaryButtonText: {
    color: '#D4CEE3',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: '#74B4FF',
  },
  submitButton: {
    flex: 1,
  },
  primaryButtonDisabled: {
    opacity: 0.45,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  shutterOuter: {
    width: 130,
    height: 130,
    borderRadius: 65,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#26222A',
    borderWidth: 4,
    borderColor: '#D741FF',
    marginBottom: 38,
  },
  shutterMiddle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7E2FF',
  },
  shutterInner: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#CF2CFF',
  },
  libraryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: '#201E26',
    borderWidth: 1,
    borderColor: '#312E3B',
  },
  libraryButtonText: {
    color: '#EEE7FF',
    fontSize: 15,
    fontWeight: '700',
  },
  skipButton: {
    marginTop: 18,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  skipText: {
    color: '#8E899A',
    fontSize: 15,
    fontWeight: '600',
  },
});
