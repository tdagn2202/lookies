import { type Href, Redirect, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

import { AuthShell, authFormStyles } from '@/components/auth/auth-shell';
import { useProfile } from '@/providers/profile-provider';

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function RegisterScreen() {
  const router = useRouter();
  const { isHydrating, profile, register } = useProfile();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  const errors = useMemo(() => {
    return {
      displayName: displayName.trim().length === 0 ? 'Tên hiển thị không được để trống.' : '',
      email:
        email.trim().length === 0
          ? 'Hãy nhập email để tạo tài khoản.'
          : !isValidEmail(email.trim())
            ? 'Email chưa đúng định dạng.'
            : '',
      password: password.trim().length === 0 ? 'Hãy nhập mật khẩu cho tài khoản mới.' : '',
      confirmPassword:
        confirmPassword.trim().length === 0
          ? 'Hãy xác nhận lại mật khẩu.'
          : confirmPassword !== password
            ? 'Mật khẩu xác nhận chưa khớp.'
            : '',
    };
  }, [confirmPassword, displayName, email, password]);

  const canSubmit = Object.values(errors).every((value) => value.length === 0);

  if (isHydrating) {
    return (
      <View style={authFormStyles.loadingScreen}>
        <ActivityIndicator size="large" color="#74B4FF" />
      </View>
    );
  }

  if (profile.sessionState === 'signed_in') {
    return <Redirect href="/(tabs)" />;
  }

  const handleSubmit = async () => {
    setSubmitted(true);
    setAuthError('');
    setAuthMessage('');

    if (!canSubmit || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await register({ displayName, email, password, confirmPassword });

      if (result?.error) {
        setAuthError(result.error);
        return;
      }

      if (result?.needsEmailConfirmation) {
        setAuthMessage('Tài khoản đã được tạo. Hãy kiểm tra email để xác nhận trước khi đăng nhập.');
        return;
      }

      router.replace('/(tabs)' as Href);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Tạo locket riêng"
      title="Đăng ký để bắt đầu lưu lại cảm xúc mỗi ngày"
      subtitle="Tạo hồ sơ đầu tiên của bạn và biến mỗi tấm ảnh thành một mood keepsake."
      switchLabel="Đã có tài khoản?"
      switchText="Đăng nhập"
      onSwitch={() => router.push('/login' as Href)}
      onContinueAsGuest={() => router.replace('/(tabs)' as Href)}>
      <View style={authFormStyles.form}>
        <View style={authFormStyles.fieldBlock}>
          <Text style={authFormStyles.label}>Tên hiển thị</Text>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Ví dụ: Linh An"
            placeholderTextColor="#7E798E"
            style={authFormStyles.input}
            maxLength={40}
          />
          {submitted && errors.displayName ? <Text style={authFormStyles.errorText}>{errors.displayName}</Text> : null}
        </View>

        <View style={authFormStyles.fieldBlock}>
          <Text style={authFormStyles.label}>Email</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="linhan@email.com"
            placeholderTextColor="#7E798E"
            style={authFormStyles.input}
          />
          {submitted && errors.email ? <Text style={authFormStyles.errorText}>{errors.email}</Text> : null}
        </View>

        <View style={authFormStyles.fieldBlock}>
          <Text style={authFormStyles.label}>Mật khẩu</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="Tạo mật khẩu mới"
            placeholderTextColor="#7E798E"
            style={authFormStyles.input}
          />
          {submitted && errors.password ? <Text style={authFormStyles.errorText}>{errors.password}</Text> : null}
        </View>

        <View style={authFormStyles.fieldBlock}>
          <Text style={authFormStyles.label}>Xác nhận mật khẩu</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Nhập lại mật khẩu"
            placeholderTextColor="#7E798E"
            style={authFormStyles.input}
          />
          <Text style={authFormStyles.helperText}>Sau khi đăng ký, hồ sơ sẽ bắt đầu với avatar và sinh nhật trống.</Text>
          {submitted && errors.confirmPassword ? (
            <Text style={authFormStyles.errorText}>{errors.confirmPassword}</Text>
          ) : null}
        </View>

        {authMessage ? <Text style={authFormStyles.successText}>{authMessage}</Text> : null}
        {authError ? <Text style={authFormStyles.errorText}>{authError}</Text> : null}

        <Pressable
          disabled={isSubmitting}
          onPress={handleSubmit}
          style={[
            authFormStyles.primaryButton,
            ((!canSubmit && submitted) || isSubmitting) && authFormStyles.primaryButtonDisabled,
          ]}>
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={authFormStyles.primaryButtonText}>Tạo tài khoản</Text>
          )}
        </Pressable>
      </View>
    </AuthShell>
  );
}
