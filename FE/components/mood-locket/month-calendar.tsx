import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { CalendarDayCell } from '@/components/mood-locket/calendar-day-cell';
import { formatMonthLabel, getMonthMatrix, VIETNAMESE_WEEKDAYS } from '@/features/mood-locket/date';
import { type MoodEntry } from '@/features/mood-locket/types';

type MonthCalendarProps = {
  monthDate: Date;
  entriesByDate: Record<string, MoodEntry[]>;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (dateKey: string) => void;
  highlightedDateKey?: string;
};

export function MonthCalendar({
  monthDate,
  entriesByDate,
  onPreviousMonth,
  onNextMonth,
  onSelectDate,
  highlightedDateKey,
}: MonthCalendarProps) {
  const monthCells = getMonthMatrix(monthDate);

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onPreviousMonth} style={styles.navButton}>
          <Ionicons name="chevron-back" size={24} color="#78B0FF" />
        </TouchableOpacity>

        <Text style={styles.headerLabel}>{formatMonthLabel(monthDate)}</Text>

        <TouchableOpacity onPress={onNextMonth} style={styles.navButton}>
          <Ionicons name="chevron-forward" size={24} color="#78B0FF" />
        </TouchableOpacity>
      </View>

      <View style={styles.calendarCard}>
        <View style={styles.weekdaysRow}>
          {VIETNAMESE_WEEKDAYS.map((weekday) => (
            <Text key={weekday} style={styles.weekdayLabel}>
              {weekday}
            </Text>
          ))}
        </View>

        <View style={styles.grid}>
          {monthCells.map((cell) => (
            <CalendarDayCell
              key={cell.dateKey}
              dateNumber={cell.date.getDate()}
              entries={entriesByDate[cell.dateKey] ?? []}
              isCurrentMonth={cell.isCurrentMonth}
              isSelected={cell.dateKey === highlightedDateKey}
              isToday={cell.isToday}
              onPress={() => onSelectDate(cell.dateKey)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#23222C',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  navButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D2231',
  },
  headerLabel: {
    color: '#FAF8FF',
    fontSize: 17,
    fontWeight: '800',
    textTransform: 'lowercase',
  },
  calendarCard: {
    backgroundColor: '#201F28',
    borderRadius: 28,
    paddingHorizontal: 10,
    paddingTop: 14,
    paddingBottom: 12,
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  weekdayLabel: {
    width: '14.2857%',
    textAlign: 'center',
    color: '#9692A2',
    fontSize: 13,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
});
