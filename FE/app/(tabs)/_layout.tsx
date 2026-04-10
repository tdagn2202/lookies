import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import React from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  useColorScheme();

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
      <NativeTabs.Trigger name="personal" >
        <Label>Cá nhân</Label>
        <Icon sf="person.fill" drawable="ic_menu_manage" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
