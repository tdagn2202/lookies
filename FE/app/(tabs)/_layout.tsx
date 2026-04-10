import { Tabs } from 'expo-router';
import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import React from 'react';
import { Platform } from 'react-native';

import { AndroidTabBar } from '@/components/navigation/android-tab-bar';
import { useColorScheme } from '@/hooks/use-color-scheme';

function IosTabsLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Label>Trang chủ</Label>
        <Icon sf="house.fill" drawable="ic_menu_view" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="camera" role="search">
        <Label>Chụp</Label>
        <Icon sf="camera.fill" drawable="ic_menu_camera" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="statistic">
        <Label>Thống kê</Label>
        <Icon sf="chart.bar.fill" drawable="ic_menu_sort_by_size" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="personal">
        <Label>Cá nhân</Label>
        <Icon sf="person.fill" drawable="ic_menu_manage" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function AndroidTabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <AndroidTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'none',
        sceneStyle: {
          backgroundColor: '#141316',
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Trang chủ' }} />
      <Tabs.Screen name="statistic" options={{ title: 'Thống kê' }} />
      <Tabs.Screen name="personal" options={{ title: 'Cá nhân' }} />
      <Tabs.Screen
        name="camera"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  useColorScheme();

  if (Platform.OS === 'ios') {
    return <IosTabsLayout />;
  }

  return <AndroidTabsLayout />;
}
