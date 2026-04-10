import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MoodDonutChart } from '@/components/mood-locket/mood-donut-chart';
import { MoodTrendChart } from '@/components/mood-locket/mood-trend-chart';
import { StatisticSegmentedControl } from '@/components/mood-locket/statistic-segmented-control';
import { StatisticSummaryCard } from '@/components/mood-locket/statistic-summary-card';
import {
  buildStatisticSummary,
  canNavigateToNextRange,
  formatStatisticRangeLabel,
  shiftStatisticAnchorDate,
  type StatisticRange,
  type StatisticView,
} from '@/features/mood-locket/statistics';
import { useMoodLocket } from '@/providers/mood-locket-provider';

export default function StatisticScreen() {
  const { entries, isHydrating } = useMoodLocket();
  const [range, setRange] = useState<StatisticRange>('month');
  const [view, setView] = useState<StatisticView>('mood');
  const [anchorDate, setAnchorDate] = useState(() => new Date());

  const summary = useMemo(() => buildStatisticSummary(entries, range, anchorDate), [entries, range, anchorDate]);
  const rangeLabel = formatStatisticRangeLabel(range, anchorDate);
  const canGoNext = canNavigateToNextRange(range, anchorDate);

  const dominantMoodText = summary.dominantMood
    ? `${summary.dominantMood.mood} ${Math.round(summary.dominantMood.percentage)}%`
    : 'Chưa có';

  const handleRangeChange = (nextRange: StatisticRange) => {
    setRange(nextRange);
    if (nextRange === 'year') {
      setAnchorDate((currentDate) => new Date(currentDate.getFullYear(), 0, 1));
      return;
    }

    if (nextRange === 'month') {
      setAnchorDate((currentDate) => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StatisticSegmentedControl
          options={[
            { label: 'Tháng', value: 'month' },
            { label: 'Năm', value: 'year' },
            { label: 'Tất cả', value: 'all' },
          ]}
          value={range}
          onChange={handleRangeChange}
        />

        <View style={styles.periodRow}>
          <Pressable
            onPress={() => setAnchorDate((currentDate) => shiftStatisticAnchorDate(currentDate, range, -1))}
            style={styles.periodButton}
            disabled={range === 'all'}>
            <Ionicons name="chevron-back" size={26} color={range === 'all' ? '#494656' : '#CFCAD9'} />
          </Pressable>

          <Text style={styles.periodLabel}>{rangeLabel}</Text>

          <Pressable
            onPress={() => setAnchorDate((currentDate) => shiftStatisticAnchorDate(currentDate, range, 1))}
            style={styles.periodButton}
            disabled={!canGoNext}>
            <Ionicons name="chevron-forward" size={26} color={canGoNext ? '#CFCAD9' : '#494656'} />
          </Pressable>
        </View>

        <View style={styles.summaryGrid}>
          <View style={styles.summaryTopRow}>
            <StatisticSummaryCard
              icon="images-outline"
              iconColor="#89BFFF"
              iconBackgroundColor="#273247"
              title="Tổng entry"
              value={`${summary.totalEntries}`}
            />
            <StatisticSummaryCard
              icon="sparkles-outline"
              iconColor="#FF9A8B"
              iconBackgroundColor="#402A31"
              title="Mood nổi bật"
              value={dominantMoodText}
              accentColor="#FF8D88"
            />
          </View>

          <StatisticSummaryCard
            icon="flame-outline"
            iconColor="#8EE1B2"
            iconBackgroundColor="#24372F"
            title="Chuỗi ngày"
            value={`${summary.currentStreak} ngày`}
            accentColor="#99E2B8"
            subtitle="Đang giữ nhịp check-in"
            variant="emphasis"
          />
        </View>

        <View style={styles.supportChips}>
          <View style={styles.supportChip}>
            <Text style={styles.supportChipLabel}>Mood khác nhau</Text>
            <Text style={styles.supportChipValue}>{summary.uniqueMoodCount}</Text>
          </View>
          <View style={styles.supportChip}>
            <Text style={styles.supportChipLabel}>Khoảnh khắc kèm tâm tư</Text>
            <Text style={styles.supportChipValue}>
              {summary.filteredEntries.filter((entry) => entry.note.trim().length > 0).length}
            </Text>
          </View>
        </View>

        <StatisticSegmentedControl
          options={[
            { label: 'Mood', value: 'mood' },
            { label: 'Xu hướng', value: 'trend' },
            { label: 'Nhật ký', value: 'journal' },
          ]}
          value={view}
          onChange={setView}
        />

        <View style={styles.card}>
          {isHydrating ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color="#89BFFF" />
              <Text style={styles.emptyTitle}>Đang tải thống kê</Text>
              <Text style={styles.emptySubtitle}>Dữ liệu cảm xúc đang được đọc từ Supabase.</Text>
            </View>
          ) : null}

          {!isHydrating && summary.totalEntries === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Chưa có dữ liệu trong khoảng này</Text>
              <Text style={styles.emptySubtitle}>Thử đổi sang khoảng thời gian khác hoặc thêm vài cảm xúc mới để xem thống kê.</Text>
            </View>
          ) : null}

          {!isHydrating && summary.totalEntries > 0 && view === 'mood' ? (
            <>
              <MoodDonutChart
                data={summary.moodBreakdown}
                centerLabel="Mood nổi bật"
                centerValue={summary.dominantMood?.mood ?? 'Chưa có'}
                centerCaption={`${summary.totalEntries} khoảnh khắc`}
              />

              <View style={styles.breakdownList}>
                {summary.moodBreakdown.map((item) => (
                  <View key={item.mood} style={styles.breakdownItem}>
                    <View style={styles.breakdownTopRow}>
                      <View style={styles.breakdownMood}>
                        <View style={[styles.breakdownDot, { backgroundColor: item.color }]} />
                        <Text style={styles.breakdownMoodText}>{item.mood}</Text>
                      </View>
                      <Text style={styles.breakdownCount}>{item.count}</Text>
                    </View>

                    <View style={styles.progressTrack}>
                      <View style={[styles.progressFill, { width: `${item.percentage}%`, backgroundColor: item.color }]} />
                    </View>

                    <Text style={styles.breakdownPercent}>{Math.round(item.percentage)}%</Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          {!isHydrating && summary.totalEntries > 0 && view === 'trend' ? (
            <View style={styles.trendSection}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Tần suất ghi cảm xúc</Text>
                <Text style={styles.cardSubtitle}>
                  {range === 'month'
                    ? 'Số lần check-in theo ngày trong tháng'
                    : 'Số lần check-in theo từng tháng'}
                </Text>
              </View>
              <MoodTrendChart points={summary.trendPoints} />
            </View>
          ) : null}

          {!isHydrating && summary.totalEntries > 0 && view === 'journal' ? (
            <View style={styles.journalSection}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Nhật ký gần đây</Text>
                <Text style={styles.cardSubtitle}>Các khoảnh khắc mới nhất trong khoảng thời gian đang chọn</Text>
              </View>

              {summary.filteredEntries.slice(0, 8).map((entry) => (
                <View key={entry.id} style={styles.journalCard}>
                  <Image source={{ uri: entry.imageUri }} style={styles.journalImage} contentFit="cover" />
                  <View style={styles.journalContent}>
                    <View style={styles.journalHead}>
                      <Text style={styles.journalMood}>{entry.mood}</Text>
                      <Text style={styles.journalTime}>
                        {new Intl.DateTimeFormat('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(entry.createdAt))}
                      </Text>
                    </View>
                    <Text style={styles.journalNote}>
                      {entry.note.trim().length > 0 ? entry.note : 'Không có ghi chú cho khoảnh khắc này.'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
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
    paddingTop: 16,
    paddingBottom: 112,
    gap: 14,
  },
  periodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  periodButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#201F27',
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodLabel: {
    flex: 1,
    color: '#FAF8FF',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  summaryGrid: {
    gap: 10,
  },
  summaryTopRow: {
    flexDirection: 'row',
    gap: 10,
  },
  supportChips: {
    flexDirection: 'row',
    gap: 8,
  },
  supportChip: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: '#201F27',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  supportChipLabel: {
    color: '#9892A5',
    fontSize: 12,
    fontWeight: '600',
  },
  supportChipValue: {
    color: '#DCEEFF',
    fontSize: 16,
    fontWeight: '800',
  },
  card: {
    borderRadius: 30,
    backgroundColor: '#201F27',
    padding: 16,
    minHeight: 500,
    gap: 14,
  },
  emptyState: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  loadingState: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    gap: 10,
  },
  emptyTitle: {
    color: '#FAF8FF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#9A95A8',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  breakdownList: {
    gap: 14,
  },
  breakdownItem: {
    gap: 7,
  },
  breakdownTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  breakdownMood: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  breakdownDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  breakdownMoodText: {
    color: '#F5F1FF',
    fontSize: 16,
    fontWeight: '800',
  },
  breakdownCount: {
    color: '#F7FAFF',
    fontSize: 15,
    fontWeight: '800',
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#2C2A34',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  breakdownPercent: {
    color: '#80A6C8',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
  trendSection: {
    gap: 14,
  },
  cardHeader: {
    gap: 4,
  },
  cardTitle: {
    color: '#FBF8FF',
    fontSize: 20,
    fontWeight: '800',
  },
  cardSubtitle: {
    color: '#9993A6',
    fontSize: 13,
    lineHeight: 19,
  },
  journalSection: {
    gap: 12,
  },
  journalCard: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 22,
    backgroundColor: '#292731',
    padding: 9,
  },
  journalImage: {
    width: 70,
    height: 88,
    borderRadius: 14,
    backgroundColor: '#25232C',
  },
  journalContent: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 6,
  },
  journalHead: {
    gap: 3,
  },
  journalMood: {
    color: '#FAF8FF',
    fontSize: 16,
    fontWeight: '800',
  },
  journalTime: {
    color: '#86B8F3',
    fontSize: 12,
    fontWeight: '700',
  },
  journalNote: {
    color: '#C3BED0',
    fontSize: 13,
    lineHeight: 18,
  },
});
