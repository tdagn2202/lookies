import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { type Href, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type VisibleTabConfig = {
  key: 'index' | 'statistic' | 'personal';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const VISIBLE_TABS: VisibleTabConfig[] = [
  { key: 'index', label: 'Trang chủ', icon: 'home' },
  { key: 'statistic', label: 'Thống kê', icon: 'pie-chart' },
  { key: 'personal', label: 'Cá nhân', icon: 'person' },
];

export function AndroidTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={styles.outer}>
      <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <View style={styles.bar}>
          {VISIBLE_TABS.map((tab) => {
            const routeIndex = state.routes.findIndex((route) => route.name === tab.key);
            const route = state.routes[routeIndex];
            const isFocused = state.index === routeIndex;
            const label =
              typeof descriptors[route.key]?.options.tabBarLabel === 'string'
                ? descriptors[route.key]?.options.tabBarLabel
                : tab.label;

            return (
              <Pressable
                key={tab.key}
                onPress={() => navigation.navigate(tab.key)}
                style={[styles.item, isFocused && styles.itemActive]}>
                <Ionicons
                  name={tab.icon}
                  size={20}
                  color={isFocused ? '#F8FBFF' : '#8B879A'}
                />
                <Text style={[styles.itemLabel, isFocused && styles.itemLabelActive]}>{label}</Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => router.push('/capture' as Href)}
            style={({ pressed }) => [styles.cameraButton, pressed && styles.cameraButtonPressed]}>
            <View style={styles.cameraCore}>
              <Ionicons name="camera" size={20} color="#FFFFFF" />
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  container: {
    paddingHorizontal: 18,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxHeight: 65,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#1A1920',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#2A2831',
    shadowColor: '#09090E',
    shadowOpacity: 0.28,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 18,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 50,
    borderRadius: 16,
    paddingHorizontal: 4,
    paddingVertical: 7,
  },
  itemActive: {
    backgroundColor: '#262D3A',
  },
  itemLabel: {
    color: '#8B879A',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  itemLabelActive: {
    color: '#F8FBFF',
  },
  cameraButton: {
    width: 70,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    // marginTop: -12,
    borderRadius: 20,
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  cameraButtonPressed: {
    opacity: 0.88,
  },
  cameraCore: {
    width: 60,
    height: 60,
    borderRadius: 100,
    backgroundColor: '#74B4FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#A7D1FF',
    shadowColor: '#74B4FF',
    shadowOpacity: 0.24,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 10,
  },
});
