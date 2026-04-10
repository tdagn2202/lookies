import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MonthCalendar } from '@/components/mood-locket/month-calendar';
import { MoodDonutChart } from '@/components/mood-locket/mood-donut-chart';
import { MoodTrendChart } from '@/components/mood-locket/mood-trend-chart';
import { StatisticSegmentedControl } from '@/components/mood-locket/statistic-segmented-control';
import { StatisticSummaryCard } from '@/components/mood-locket/statistic-summary-card';
import { formatDateKey, parseDateKey } from '@/features/mood-locket/date';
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
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [calendarMonthDate, setCalendarMonthDate] = useState(() => new Date());
  const pickerOpacity = useRef(new Animated.Value(0)).current;
  const pickerTranslateY = useRef(new Animated.Value(28)).current;
  const pickerScale = useRef(new Animated.Value(0.96)).current;

  const summary = useMemo(() => buildStatisticSummary(entries, range, anchorDate), [entries, range, anchorDate]);
  const rangeLabel = formatStatisticRangeLabel(range, anchorDate);
  const canGoNext = canNavigateToNextRange(range, anchorDate);
  const entriesByDate = useMemo(
    () =>
      entries.reduce<Record<string, typeof entries>>((groups, entry) => {
        groups[entry.date] = [...(groups[entry.date] ?? []), entry];
        return groups;
      }, {}),
    [entries]
  );
  const availableViewOptions = range === 'day'
    ? [
        { label: 'Mood', value: 'mood' as const },
        { label: 'Nhật ký', value: 'journal' as const },
      ]
    : [
        { label: 'Mood', value: 'mood' as const },
        { label: 'Xu hướng', value: 'trend' as const },
        { label: 'Nhật ký', value: 'journal' as const },
      ];

  const dominantMoodText = summary.dominantMood
    ? `${summary.dominantMood.mood} ${Math.round(summary.dominantMood.percentage)}%`
    : 'Chưa có';
  const emptyTitle = range === 'day' ? 'Chưa có dữ liệu cho ngày này' : 'Chưa có dữ liệu trong khoảng này';
  const emptySubtitle =
    range === 'day'
      ? 'Thử chọn một ngày khác hoặc thêm vài cảm xúc mới để xem thống kê chi tiết theo ngày.'
      : 'Thử đổi sang khoảng thời gian khác hoặc thêm vài cảm xúc mới để xem thống kê.';

  const handleRangeChange = (nextRange: StatisticRange) => {
    setRange(nextRange);
    if (nextRange === 'day' && view === 'trend') {
      setView('mood');
    }

    if (nextRange === 'year') {
      setAnchorDate((currentDate) => new Date(currentDate.getFullYear(), 0, 1));
      return;
    }

    if (nextRange === 'month') {
      setAnchorDate((currentDate) => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1));
    }
  };

  const handleOpenDatePicker = () => {
    if (range === 'all') {
      return;
    }

    setCalendarMonthDate(new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1));
    setIsDatePickerVisible(true);
  };

  const handleSelectDate = (dateKey: string) => {
    const selectedDate = parseDateKey(dateKey);
    setAnchorDate(selectedDate);
    setCalendarMonthDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    setRange('day');
    if (view === 'trend') {
      setView('mood');
    }
    setIsDatePickerVisible(false);
  };

  useEffect(() => {
    if (!isDatePickerVisible || Platform.OS !== 'ios') {
      return;
    }

    pickerOpacity.setValue(0);
    pickerTranslateY.setValue(28);
    pickerScale.setValue(0.96);

    Animated.parallel([
      Animated.timing(pickerOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(pickerTranslateY, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(pickerScale, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isDatePickerVisible, pickerOpacity, pickerScale, pickerTranslateY]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StatisticSegmentedControl
          options={[
            { label: 'Ngày', value: 'day' },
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

          <Pressable onPress={handleOpenDatePicker} disabled={range === 'all'} style={styles.periodLabelButton}>
            <Text style={styles.periodLabel}>{rangeLabel}</Text>
            {range !== 'all' ? <Ionicons name="calendar-outline" size={18} color="#9EC7F6" /> : null}
          </Pressable>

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
          options={availableViewOptions}
          value={view}
          onChange={(nextView) => setView(nextView)}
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
              <Text style={styles.emptyTitle}>{emptyTitle}</Text>
              <Text style={styles.emptySubtitle}>{emptySubtitle}</Text>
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

      {isDatePickerVisible ? (
        <View style={styles.sheetOverlay} pointerEvents="box-none">
          <AnimatedPressable
            style={[
              styles.sheetBackdrop,
              Platform.OS === 'ios' ? { opacity: pickerOpacity } : null,
            ]}
            onPress={() => setIsDatePickerVisible(false)}
          />
          <Animated.View
            style={[
              styles.sheetContainer,
              Platform.OS === 'ios'
                ? {
                    opacity: pickerOpacity,
                    transform: [{ translateY: pickerTranslateY }, { scale: pickerScale }],
                  }
                : null,
            ]}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Chọn ngày để xem thống kê</Text>
            <Text style={styles.sheetSubtitle}>Chọn một ngày cụ thể, màn thống kê sẽ chuyển sang chế độ ngày.</Text>
            <MonthCalendar
              monthDate={calendarMonthDate}
              entriesByDate={entriesByDate}
              highlightedDateKey={formatDateKey(anchorDate)}
              onPreviousMonth={() =>
                setCalendarMonthDate(
                  (currentDate) => new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
                )
              }
              onNextMonth={() =>
                setCalendarMonthDate(
                  (currentDate) => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
                )
              }
              onSelectDate={handleSelectDate}
            />
          </Animated.View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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
  periodLabelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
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
  sheetOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(9, 9, 14, 0.56)',
  },
  sheetContainer: {
    backgroundColor: '#18171D',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 24,
    gap: 12,
  },
  sheetHandle: {
    width: 54,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#3A3645',
    alignSelf: 'center',
  },
  sheetTitle: {
    color: '#FAF8FF',
    fontSize: 20,
    fontWeight: '800',
  },
  sheetSubtitle: {
    color: '#A29CAE',
    fontSize: 13,
    lineHeight: 19,
  },
});
