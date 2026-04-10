import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProfile } from '@/providers/profile-provider';

function isValidBirthday(value: string) {
  if (value.trim().length === 0) {
    return true;
  }

  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!match) {
    return false;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    year >= 1900 &&
    year <= new Date().getFullYear()
  );
}

export default function ProfileEditScreen() {
  const router = useRouter();
  const { profile, updateProfile } = useProfile();
  const [displayName, setDisplayName] = useState(profile.sessionState === 'guest' ? '' : profile.displayName);
  const [avatarUri, setAvatarUri] = useState<string | null>(profile.avatarUri);
  const [birthday, setBirthday] = useState(profile.birthday);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const birthdayError = useMemo(() => {
    if (birthday.trim().length === 0 || isValidBirthday(birthday)) {
      return '';
    }

    return 'Sinh nhật phải có dạng DD/MM/YYYY.';
  }, [birthday]);

  const nameError = displayName.trim().length === 0 ? 'Tên hiển thị không được để trống.' : '';
  const canSubmit = !nameError && !birthdayError;

  const close = () => router.back();

  const handlePickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
      aspect: [1, 1],
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    console.log('[profile-edit] submit:start', {
      hasAvatar: Boolean(avatarUri),
      birthday,
      displayName,
    });
    if (!canSubmit || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const result = await updateProfile({
        displayName: displayName.trim(),
        avatarUri,
        birthday: birthday.trim(),
      });

      console.log('[profile-edit] submit:result', result ?? {});

      if (result?.error) {
        setSubmitError(result.error);
        return;
      }

      Alert.alert('Đã cập nhật', 'Thông tin cá nhân của bạn đã được lưu.');
      close();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể cập nhật hồ sơ lúc này.';
      console.log('[profile-edit] submit:error', { error: message });
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
      console.log('[profile-edit] submit:done');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Pressable style={styles.backdrop} onPress={close} />

      <View style={styles.sheet}>
        <View style={styles.handle} />

        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Cập nhật thông tin cá nhân</Text>
            <Text style={styles.subtitle}>Điều chỉnh tên, avatar và ngày sinh cho hồ sơ của bạn.</Text>
          </View>

          <Pressable onPress={close} style={styles.closeButton}>
            <Ionicons name="close" size={20} color="#D6D2E4" />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
          <View style={styles.avatarSection}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarPreview} contentFit="cover" />
            ) : (
              <View style={styles.avatarPreviewFallback}>
                <Ionicons name="sparkles" size={26} color="#D8ECFF" />
              </View>
            )}

            <View style={styles.avatarActions}>
              <Text style={styles.inputLabel}>Ảnh đại diện</Text>
              <Pressable onPress={handlePickAvatar} style={styles.avatarButton}>
                <Ionicons name="image-outline" size={16} color="#8FC1FF" />
                <Text style={styles.avatarButtonText}>Chọn từ thư viện</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.inputLabel}>Tên hiển thị</Text>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Nhập tên của bạn"
              placeholderTextColor="#807B8D"
              style={styles.input}
              maxLength={40}
            />
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.inputLabel}>Sinh nhật</Text>
            <TextInput
              value={birthday}
              onChangeText={setBirthday}
              placeholder="DD/MM/YYYY"
              placeholderTextColor="#807B8D"
              style={styles.input}
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />
            <Text style={styles.helperText}>Để trống nếu bạn chưa muốn thêm vào hồ sơ.</Text>
            {birthdayError ? <Text style={styles.errorText}>{birthdayError}</Text> : null}
          </View>

          {submitError ? <Text style={styles.errorText}>{submitError}</Text> : null}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable onPress={close} disabled={isSubmitting} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Huỷ</Text>
          </Pressable>

          <Pressable
            onPress={handleSave}
            disabled={!canSubmit || isSubmitting}
            style={[styles.primaryButton, (!canSubmit || isSubmitting) && styles.primaryButtonDisabled]}>
            {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>Lưu</Text>}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(20, 19, 22, 0.58)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    backgroundColor: '#23222D',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
    maxHeight: '88%',
  },
  handle: {
    width: 56,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#4A4759',
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 16,
  },
  title: {
    color: '#FAF8FF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    color: '#9B98AA',
    fontSize: 13,
    lineHeight: 19,
    maxWidth: 260,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2E2C38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: 16,
    paddingBottom: 12,
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 24,
    backgroundColor: '#292731',
    padding: 14,
  },
  avatarPreview: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#25232C',
  },
  avatarPreviewFallback: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2B3450',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarActions: {
    flex: 1,
    gap: 10,
  },
  avatarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    borderRadius: 18,
    backgroundColor: '#273247',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  avatarButtonText: {
    color: '#8FC1FF',
    fontSize: 13,
    fontWeight: '700',
  },
  fieldBlock: {
    gap: 8,
  },
  inputLabel: {
    color: '#E7E0F2',
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    borderRadius: 20,
    backgroundColor: '#292731',
    borderWidth: 1,
    borderColor: '#393544',
    color: '#FBF8FF',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  helperText: {
    color: '#8E899C',
    fontSize: 12,
    lineHeight: 17,
  },
  errorText: {
    color: '#FF9FA2',
    fontSize: 12,
    lineHeight: 17,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 10,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: '#292731',
    borderWidth: 1,
    borderColor: '#3A3646',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
  },
  secondaryButtonText: {
    color: '#D4CEE3',
    fontSize: 15,
    fontWeight: '700',
  },
  primaryButton: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: '#74B4FF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
  },
  primaryButtonDisabled: {
    opacity: 0.45,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
