import { Ionicons } from '@expo/vector-icons';
import { type Href, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DashboardHeader } from '@/components/mood-locket/dashboard-header';
import { MonthCalendar } from '@/components/mood-locket/month-calendar';
import { formatDateKey, parseDateKey } from '@/features/mood-locket/date';
import { useMoodLocket } from '@/providers/mood-locket-provider';

export default function DashboardScreen() {
  const router = useRouter();
  const { entries, isHydrating } = useMoodLocket();
  const todayKey = formatDateKey(new Date());
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());

  const entriesByDate = useMemo(() => {
    return entries.reduce<Record<string, typeof entries>>((groups, entry) => {
      const existingEntries = groups[entry.date] ?? [];
      groups[entry.date] = [...existingEntries, entry].sort(
        (left, right) => right.createdAt.localeCompare(left.createdAt)
      );
      return groups;
    }, {});
  }, [entries]);

  const featuredEntry =
    entries
      .filter((entry) => {
        const date = parseDateKey(entry.date);
        return (
          date.getMonth() === visibleMonth.getMonth() &&
          date.getFullYear() === visibleMonth.getFullYear()
        );
      })
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0] ?? entries[0];

  const thisMonthEntries = entries.filter((entry) => {
    const date = parseDateKey(entry.date);
    return (
      date.getMonth() === visibleMonth.getMonth() &&
      date.getFullYear() === visibleMonth.getFullYear()
    );
  }).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <DashboardHeader
          totalEntries={entries.length}
          thisMonthEntries={thisMonthEntries}
          selectedMoodLabel={featuredEntry?.mood}
        />

        <View style={styles.segmentRow}>
          <View style={styles.segmentPill}>
            <Text style={styles.segmentPassive}>Lịch</Text>
            <View style={styles.segmentActive}>
              <Text style={styles.segmentActiveText}>Tháng</Text>
              <View style={styles.segmentBadge}>
                <Text style={styles.segmentBadgeText}>1</Text>
              </View>
            </View>
          </View>

          <View style={styles.quickActions}>
            <View style={styles.quickAction}>
              <Ionicons name="eye-outline" size={20} color="#7AB1FF" />
            </View>
            <View style={styles.quickAction}>
              <Ionicons name="color-wand-outline" size={20} color="#7AB1FF" />
            </View>
          </View>
        </View>

        <View style={styles.calendarSection}>
          {isHydrating ? (
            <View style={styles.loadingCard}>
              <ActivityIndicator color="#7AB1FF" />
              <Text style={styles.loadingTitle}>Đang tải khoảnh khắc</Text>
              <Text style={styles.loadingSubtitle}>Dữ liệu lịch cảm xúc đang được đồng bộ từ Supabase.</Text>
            </View>
          ) : (
            <MonthCalendar
              monthDate={visibleMonth}
              entriesByDate={entriesByDate}
              highlightedDateKey={todayKey}
              onPreviousMonth={() =>
                setVisibleMonth(
                  (currentDate) => new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
                )
              }
              onNextMonth={() =>
                setVisibleMonth(
                  (currentDate) => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
                )
              }
              onSelectDate={(dateKey) =>
                router.push({
                  pathname: '/day-detail',
                  params: { dateKey },
                } as Href)
              }
            />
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
    paddingTop: 6,
    paddingBottom: 128,
    gap: 16,
  },
  segmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  segmentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1D25',
    borderRadius: 22,
    padding: 5,
    gap: 4,
  },
  segmentPassive: {
    color: '#8D899B',
    fontSize: 15,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  segmentActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#292833',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  segmentActiveText: {
    color: '#FAF8FF',
    fontSize: 15,
    fontWeight: '800',
  },
  segmentBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6EAFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  segmentBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 8,
  },
  quickAction: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E2331',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarSection: {
    marginBottom: 10,
  },
  loadingCard: {
    minHeight: 240,
    borderRadius: 30,
    backgroundColor: '#1E1D25',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 10,
  },
  loadingTitle: {
    color: '#FAF8FF',
    fontSize: 18,
    fontWeight: '800',
  },
  loadingSubtitle: {
    color: '#9C96AB',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
