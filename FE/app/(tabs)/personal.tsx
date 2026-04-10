import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { type Href, useRouter } from 'expo-router';
import React, { useMemo, useRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { buildStatisticSummary } from '@/features/mood-locket/statistics';
import { useMoodLocket } from '@/providers/mood-locket-provider';
import { useProfile } from '@/providers/profile-provider';

export default function PersonalScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView | null>(null);
  const { entries } = useMoodLocket();
  const { profile, logout } = useProfile();

  const summary = useMemo(() => buildStatisticSummary(entries, 'all', new Date()), [entries]);
  const recentEntries = useMemo(
    () => [...entries].sort((left, right) => right.createdAt.localeCompare(left.createdAt)).slice(0, 3),
    [entries]
  );
  const recentMoodChips = useMemo(
    () => Array.from(new Set(recentEntries.map((entry) => entry.mood))).slice(0, 3),
    [recentEntries]
  );

  const moodSignature = summary.dominantMood?.mood ?? 'Đang khám phá';
  const moodSignatureCaption = summary.dominantMood
    ? `${Math.round(summary.dominantMood.percentage)}% khoảnh khắc mang cảm xúc này`
    : 'Bạn chưa có đủ dữ liệu để hiện mood signature.';
  const profileName = profile.sessionState === 'guest' ? 'Khách' : profile.displayName;
  const profileSubtitle =
    profile.sessionState === 'guest'
      ? 'Bạn đang ở chế độ khách. Cập nhật hồ sơ để cá nhân hoá chiếc locket này.'
      : 'Giữ lại cảm xúc mỗi ngày, một chiếc locket nhỏ cho từng khoảnh khắc.';
  const birthdayLabel = profile.birthday.trim().length > 0 ? profile.birthday : 'Chưa thêm sinh nhật';

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn muốn chuyển về chế độ khách trên thiết bị này?', [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => {
          void logout().finally(() => {
            router.replace('/login' as Href);
          });
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.profileBlock}>
              <Text style={styles.eyebrow}>Hồ sơ cảm xúc</Text>
              <Text style={styles.title}>{profileName}</Text>
              <Text style={styles.subtitle}>{profileSubtitle}</Text>
            </View>

            <View style={styles.avatarWrap}>
              {profile.avatarUri ? (
                <Image source={{ uri: profile.avatarUri }} style={styles.avatarImage} contentFit="cover" />
              ) : (
                <View style={styles.avatarCore}>
                  <Ionicons name="sparkles" size={28} color="#D8ECFF" />
                </View>
              )}
            </View>
          </View>

          <View style={styles.heroChips}>
            <View style={styles.heroChip}>
              <Ionicons name="images-outline" size={14} color="#FF9CB7" />
              <Text style={styles.heroChipText}>{entries.length} khoảnh khắc</Text>
            </View>
            <View style={styles.heroChipSecondary}>
              <Text style={styles.heroChipSecondaryText}>{moodSignature}</Text>
            </View>
            <View style={styles.heroChipTertiary}>
              <Ionicons name="gift-outline" size={13} color="#FFC16F" />
              <Text style={styles.heroChipTertiaryText}>{birthdayLabel}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#283248' }]}>
              <Ionicons name="images-outline" size={18} color="#88BCFF" />
            </View>
            <Text style={styles.statLabel}>Tổng khoảnh khắc</Text>
            <Text style={styles.statValue}>{summary.totalEntries}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#3A2935' }]}>
              <Ionicons name="sparkles-outline" size={18} color="#FF9CB7" />
            </View>
            <Text style={styles.statLabel}>Mood signature</Text>
            <Text style={styles.statValue}>{moodSignature}</Text>
          </View>
        </View>

        <View style={styles.streakCard}>
          <View style={[styles.statIcon, styles.streakIcon]}>
            <Ionicons name="flame-outline" size={20} color="#9BE2BA" />
          </View>
          <Text style={styles.streakLabel}>Chuỗi đang giữ</Text>
          <Text style={styles.streakValue}>{summary.currentStreak} ngày</Text>
          <Text style={styles.streakCaption}>Giữ nhịp check-in để chiếc locket này tiếp tục đầy lên.</Text>
        </View>

        <View style={styles.identityCard}>
          <Text style={styles.sectionEyebrow}>Mood identity</Text>
          <Text style={styles.sectionTitle}>{moodSignature}</Text>
          <Text style={styles.identityText}>{moodSignatureCaption}</Text>

          <View style={styles.moodChipRow}>
            {recentMoodChips.length > 0 ? (
              recentMoodChips.map((mood, index) => (
                <View
                  key={`${mood}-${index}`}
                  style={[
                    styles.moodChip,
                    index === 0 && styles.moodChipPrimary,
                    index === 1 && styles.moodChipWarm,
                  ]}>
                  <Text style={styles.moodChipText}>{mood}</Text>
                </View>
              ))
            ) : (
              <View style={styles.moodChipMuted}>
                <Text style={styles.moodChipMutedText}>Chưa có mood gần đây</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.actionsCard}>
          <Text style={styles.sectionEyebrow}>Account & actions</Text>
          <Text style={styles.sectionTitle}>Tài khoản và điều hướng</Text>

          <Pressable onPress={() => router.push('/profile-edit' as Href)} style={styles.actionRow}>
            <View style={[styles.actionIcon, { backgroundColor: '#243040' }]}>
              <Ionicons name="create-outline" size={18} color="#8FC1FF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Cập nhật thông tin cá nhân</Text>
              <Text style={styles.actionSubtitle}>Đổi tên, avatar và sinh nhật trong hồ sơ của bạn.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#8A8697" />
          </Pressable>

          <Pressable onPress={() => router.push('/capture' as Href)} style={styles.actionRow}>
            <View style={[styles.actionIcon, { backgroundColor: '#273247' }]}>
              <Ionicons name="camera-outline" size={18} color="#84B8FF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Thêm khoảnh khắc</Text>
              <Text style={styles.actionSubtitle}>Mở camera và lưu lại cảm xúc mới ngay lúc này.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#8A8697" />
          </Pressable>

          <Pressable onPress={() => router.push('/statistic' as Href)} style={styles.actionRow}>
            <View style={[styles.actionIcon, { backgroundColor: '#312A39' }]}>
              <Ionicons name="pie-chart-outline" size={18} color="#F2A6FF" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Xem thống kê</Text>
              <Text style={styles.actionSubtitle}>Mở trang insight để xem xu hướng cảm xúc của bạn.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#8A8697" />
          </Pressable>

          <Pressable onPress={() => scrollRef.current?.scrollToEnd({ animated: true })} style={styles.actionRow}>
            <View style={[styles.actionIcon, { backgroundColor: '#2F261D' }]}>
              <Ionicons name="albums-outline" size={18} color="#FFC16F" />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Khoảnh khắc gần đây</Text>
              <Text style={styles.actionSubtitle}>Nhảy xuống phần preview bên dưới để xem những entry mới nhất.</Text>
            </View>
            <Ionicons name="chevron-down" size={18} color="#8A8697" />
          </Pressable>

          <Pressable onPress={handleLogout} style={[styles.actionRow, styles.logoutRow]}>
            <View style={[styles.actionIcon, { backgroundColor: '#3A252D' }]}>
              <Ionicons name="log-out-outline" size={18} color="#FF9AA4" />
            </View>
            <View style={styles.actionContent}>
              <Text style={[styles.actionTitle, styles.logoutTitle]}>Đăng xuất</Text>
              <Text style={styles.actionSubtitle}>Chuyển về chế độ khách trên thiết bị này.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#A98D98" />
          </Pressable>
        </View>

        <View style={styles.recentCard}>
          <Text style={styles.sectionEyebrow}>Recent moments</Text>
          <Text style={styles.sectionTitle}>Khoảnh khắc mới nhất</Text>

          {recentEntries.length > 0 ? (
            <View style={styles.recentList}>
              {recentEntries.map((entry) => (
                <View key={entry.id} style={styles.recentEntry}>
                  <Image source={{ uri: entry.imageUri }} style={styles.recentImage} contentFit="cover" />

                  <View style={styles.recentContent}>
                    <View style={styles.recentHead}>
                      <Text style={styles.recentMood}>{entry.mood}</Text>
                      <Text style={styles.recentTime}>
                        {new Intl.DateTimeFormat('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(entry.createdAt))}
                      </Text>
                    </View>

                    <Text style={styles.recentNote}>
                      {entry.note.trim().length > 0 ? entry.note : 'Khoảnh khắc này chưa có ghi chú đi kèm.'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="images-outline" size={26} color="#7E98B8" />
              <Text style={styles.emptyTitle}>Chưa có khoảnh khắc nào</Text>
              <Text style={styles.emptySubtitle}>Bắt đầu bằng cách chụp một tấm ảnh và gắn nó với cảm xúc đầu tiên của bạn.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#141316',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
    gap: 16,
  },
  heroCard: {
    borderRadius: 34,
    backgroundColor: '#1D1C24',
    padding: 18,
    gap: 16,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  profileBlock: {
    flex: 1,
    paddingTop: 4,
  },
  eyebrow: {
    color: '#92B7E6',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  title: {
    color: '#FAF8FF',
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: '#A4A0B0',
    fontSize: 14,
    lineHeight: 21,
  },
  avatarWrap: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#2B3450',
    borderWidth: 1,
    borderColor: '#42547D',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#74B4FF',
    shadowOpacity: 0.2,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    overflow: 'hidden',
  },
  avatarCore: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#74B4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  heroChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#30232C',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroChipText: {
    color: '#FF9CB7',
    fontSize: 13,
    fontWeight: '700',
  },
  heroChipSecondary: {
    borderRadius: 999,
    backgroundColor: '#24283A',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroChipSecondaryText: {
    color: '#FFDD8D',
    fontSize: 13,
    fontWeight: '700',
  },
  heroChipTertiary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#2E231A',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroChipTertiaryText: {
    color: '#FFC16F',
    fontSize: 13,
    fontWeight: '700',
  },
  statGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: '#211F28',
    padding: 14,
    gap: 8,
    minHeight: 118,
    justifyContent: 'space-between',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    color: '#9D98AB',
    fontSize: 13,
    fontWeight: '600',
  },
  statValue: {
    color: '#FBFAFF',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '800',
  },
  streakCard: {
    borderRadius: 28,
    backgroundColor: '#222A37',
    borderWidth: 1,
    borderColor: '#3A5377',
    padding: 16,
    gap: 8,
  },
  streakIcon: {
    backgroundColor: '#24372F',
  },
  streakLabel: {
    color: '#9DB8D8',
    fontSize: 13,
    fontWeight: '700',
  },
  streakValue: {
    color: '#99E2B8',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
  },
  streakCaption: {
    color: '#A5AFC0',
    fontSize: 13,
    lineHeight: 19,
  },
  identityCard: {
    borderRadius: 28,
    backgroundColor: '#201F27',
    padding: 16,
    gap: 10,
  },
  sectionEyebrow: {
    color: '#8FB3DD',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  sectionTitle: {
    color: '#FBF8FF',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
  },
  identityText: {
    color: '#A29DAF',
    fontSize: 14,
    lineHeight: 20,
  },
  moodChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  moodChip: {
    borderRadius: 999,
    backgroundColor: '#26242D',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  moodChipPrimary: {
    backgroundColor: '#243040',
  },
  moodChipWarm: {
    backgroundColor: '#30242D',
  },
  moodChipText: {
    color: '#F4EFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  moodChipMuted: {
    borderRadius: 999,
    backgroundColor: '#26242D',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  moodChipMutedText: {
    color: '#8E889B',
    fontSize: 13,
    fontWeight: '700',
  },
  actionsCard: {
    borderRadius: 28,
    backgroundColor: '#201F27',
    padding: 16,
    gap: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 22,
    backgroundColor: '#292731',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionContent: {
    flex: 1,
    gap: 3,
  },
  actionTitle: {
    color: '#FAF8FF',
    fontSize: 15,
    fontWeight: '800',
  },
  actionSubtitle: {
    color: '#A29DAF',
    fontSize: 12,
    lineHeight: 18,
  },
  logoutRow: {
    backgroundColor: '#31222A',
  },
  logoutTitle: {
    color: '#FFAFB6',
  },
  recentCard: {
    borderRadius: 28,
    backgroundColor: '#201F27',
    padding: 16,
    gap: 12,
  },
  recentList: {
    gap: 10,
  },
  recentEntry: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 22,
    backgroundColor: '#292731',
    padding: 10,
  },
  recentImage: {
    width: 72,
    height: 88,
    borderRadius: 14,
    backgroundColor: '#25232C',
  },
  recentContent: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 6,
  },
  recentHead: {
    gap: 3,
  },
  recentMood: {
    color: '#FAF8FF',
    fontSize: 16,
    fontWeight: '800',
  },
  recentTime: {
    color: '#86B8F3',
    fontSize: 12,
    fontWeight: '700',
  },
  recentNote: {
    color: '#C3BED0',
    fontSize: 13,
    lineHeight: 18,
  },
  emptyState: {
    minHeight: 170,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  emptyTitle: {
    color: '#FAF8FF',
    fontSize: 16,
    fontWeight: '800',
  },
  emptySubtitle: {
    color: '#9A95A8',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
});
