import { type Href, Redirect, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

import { AuthShell, authFormStyles } from '@/components/auth/auth-shell';
import { useProfile } from '@/providers/profile-provider';

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function LoginScreen() {
  const router = useRouter();
  const { isHydrating, login, profile } = useProfile();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const errors = useMemo(() => {
    return {
      email:
        email.trim().length === 0
          ? 'Hãy nhập email của bạn.'
          : !isValidEmail(email.trim())
            ? 'Email chưa đúng định dạng.'
            : '',
      password: password.trim().length === 0 ? 'Hãy nhập mật khẩu để tiếp tục.' : '',
    };
  }, [email, password]);

  const canSubmit = !errors.email && !errors.password;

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

    if (!canSubmit || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await login({ email, password });

      if (result?.error) {
        setAuthError(result.error);
        return;
      }

      router.replace('/(tabs)' as Href);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Bắt đầu từ đây"
      title="Đăng nhập để mở chiếc locket của bạn"
      subtitle="Lưu lại những khoảnh khắc và giữ mood diary luôn đồng hành cùng bạn mỗi ngày."
      switchLabel="Chưa có tài khoản?"
      switchText="Tạo tài khoản"
      onSwitch={() => router.push('/register' as Href)}
      onContinueAsGuest={() => router.replace('/(tabs)' as Href)}>
      <View style={authFormStyles.form}>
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
            placeholder="Nhập mật khẩu của bạn"
            placeholderTextColor="#7E798E"
            style={authFormStyles.input}
          />
          <Text style={authFormStyles.helperText}>Đăng nhập bằng tài khoản email đã tạo trên Supabase.</Text>
          {submitted && errors.password ? <Text style={authFormStyles.errorText}>{errors.password}</Text> : null}
        </View>

        {authError ? <Text style={authFormStyles.errorText}>{authError}</Text> : null}

        <Pressable
          disabled={isSubmitting}
          onPress={handleSubmit}
          style={[
            authFormStyles.primaryButton,
            (!canSubmit && submitted || isSubmitting) && authFormStyles.primaryButtonDisabled,
          ]}>
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={authFormStyles.primaryButtonText}>Đăng nhập</Text>
          )}
        </Pressable>
      </View>
    </AuthShell>
  );
}
