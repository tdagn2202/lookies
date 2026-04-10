import { useFocusEffect } from '@react-navigation/native';
import { type Href, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function CameraTabScreen() {
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      const firstFrame = requestAnimationFrame(() => {
        router.replace('/(tabs)' as Href);

        requestAnimationFrame(() => {
          router.push('/capture' as Href);
        });
      });

      return () => {
        cancelAnimationFrame(firstFrame);
      };
    }, [router])
  );

  return (
    <View style={styles.container}>
      <ActivityIndicator color="#7AB1FF" />
      <Text style={styles.title}>Đang mở camera</Text>
      <Text style={styles.subtitle}>Flow chụp ảnh sẽ xuất hiện ngay sau đây.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141316',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 24,
  },
  title: {
    color: '#FAF8FF',
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: '#A39DB0',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
