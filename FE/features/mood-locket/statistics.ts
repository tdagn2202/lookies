import { formatDateKey, parseDateKey } from '@/features/mood-locket/date';
import { PRESET_MOODS, type MoodEntry } from '@/features/mood-locket/types';

export type StatisticRange = 'day' | 'month' | 'year' | 'all';
export type StatisticView = 'mood' | 'trend' | 'journal';

export type MoodBreakdownItem = {
  mood: string;
  count: number;
  percentage: number;
  color: string;
};

export type TrendPoint = {
  label: string;
  shortLabel: string;
  value: number;
};

export type StatisticSummary = {
  filteredEntries: MoodEntry[];
  totalEntries: number;
  uniqueMoodCount: number;
  currentStreak: number;
  dominantMood: MoodBreakdownItem | null;
  moodBreakdown: MoodBreakdownItem[];
  trendPoints: TrendPoint[];
};

const PRESET_MOOD_COLORS: Record<(typeof PRESET_MOODS)[number], string> = {
  'Bình yên': '#8DBDFF',
  'Rạng rỡ': '#FF9A8B',
  'Suy tư': '#B19CFF',
  'Mệt nhẹ': '#84D7B3',
  'Tò mò': '#FFD479',
};

const FALLBACK_MOOD_COLORS = ['#7AC7FF', '#FF9AD5', '#9BCB8E', '#FFB37A', '#8AD9D1', '#D5A5FF'];

export function getMoodColor(mood: string) {
  if (mood in PRESET_MOOD_COLORS) {
    return PRESET_MOOD_COLORS[mood as keyof typeof PRESET_MOOD_COLORS];
  }

  const hash = Array.from(mood).reduce((total, character) => total + character.charCodeAt(0), 0);
  return FALLBACK_MOOD_COLORS[hash % FALLBACK_MOOD_COLORS.length];
}

export function formatStatisticRangeLabel(range: StatisticRange, anchorDate: Date) {
  if (range === 'day') {
    return `ngày ${anchorDate.getDate()} tháng ${anchorDate.getMonth() + 1} ${anchorDate.getFullYear()}`;
  }

  if (range === 'month') {
    return `tháng ${anchorDate.getMonth() + 1} ${anchorDate.getFullYear()}`;
  }

  if (range === 'year') {
    return `năm ${anchorDate.getFullYear()}`;
  }

  return 'tất cả cảm xúc';
}

export function shiftStatisticAnchorDate(anchorDate: Date, range: StatisticRange, direction: -1 | 1) {
  if (range === 'day') {
    return new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate() + direction);
  }

  if (range === 'month') {
    return new Date(anchorDate.getFullYear(), anchorDate.getMonth() + direction, 1);
  }

  if (range === 'year') {
    return new Date(anchorDate.getFullYear() + direction, 0, 1);
  }

  return anchorDate;
}

export function canNavigateToNextRange(range: StatisticRange, anchorDate: Date, now = new Date()) {
  if (range === 'all') {
    return false;
  }

  if (range === 'day') {
    const anchorDay = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return anchorDay.getTime() < today.getTime();
  }

  if (range === 'month') {
    return (
      anchorDate.getFullYear() < now.getFullYear() ||
      (anchorDate.getFullYear() === now.getFullYear() && anchorDate.getMonth() < now.getMonth())
    );
  }

  return anchorDate.getFullYear() < now.getFullYear();
}

export function buildStatisticSummary(
  entries: MoodEntry[],
  range: StatisticRange,
  anchorDate: Date
): StatisticSummary {
  const filteredEntries = filterEntriesByRange(entries, range, anchorDate);
  const totalEntries = filteredEntries.length;
  const moodCounts = filteredEntries.reduce<Record<string, number>>((groups, entry) => {
    groups[entry.mood] = (groups[entry.mood] ?? 0) + 1;
    return groups;
  }, {});

  const moodBreakdown = Object.entries(moodCounts)
    .map(([mood, count]) => ({
      mood,
      count,
      percentage: totalEntries > 0 ? (count / totalEntries) * 100 : 0,
      color: getMoodColor(mood),
    }))
    .sort((left, right) => {
      if (right.count === left.count) {
        return left.mood.localeCompare(right.mood, 'vi');
      }

      return right.count - left.count;
    });

  return {
    filteredEntries,
    totalEntries,
    uniqueMoodCount: moodBreakdown.length,
    currentStreak: calculateCurrentStreak(filteredEntries),
    dominantMood: moodBreakdown[0] ?? null,
    moodBreakdown,
    trendPoints: buildTrendPoints(filteredEntries, range, anchorDate),
  };
}

function filterEntriesByRange(entries: MoodEntry[], range: StatisticRange, anchorDate: Date) {
  return [...entries]
    .filter((entry) => {
      const entryDate = parseDateKey(entry.date);

      if (range === 'all') {
        return true;
      }

      if (range === 'day') {
        return entry.date === formatDateKey(anchorDate);
      }

      if (range === 'month') {
        return (
          entryDate.getFullYear() === anchorDate.getFullYear() &&
          entryDate.getMonth() === anchorDate.getMonth()
        );
      }

      return entryDate.getFullYear() === anchorDate.getFullYear();
    })
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

function calculateCurrentStreak(entries: MoodEntry[]) {
  const uniqueDateKeys = Array.from(
    new Set(entries.map((entry) => parseDateKey(entry.date).getTime()).sort((left, right) => right - left))
  );

  if (uniqueDateKeys.length === 0) {
    return 0;
  }

  let streak = 1;

  for (let index = 1; index < uniqueDateKeys.length; index += 1) {
    const previousDate = new Date(uniqueDateKeys[index - 1]);
    const currentDate = new Date(uniqueDateKeys[index]);
    const differenceInDays = Math.round((previousDate.getTime() - currentDate.getTime()) / 86400000);

    if (differenceInDays === 1) {
      streak += 1;
      continue;
    }

    break;
  }

  return streak;
}

function buildTrendPoints(entries: MoodEntry[], range: StatisticRange, anchorDate: Date): TrendPoint[] {
  if (range === 'month') {
    const daysInMonth = new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 0).getDate();

    return Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const value = entries.filter((entry) => parseDateKey(entry.date).getDate() === day).length;

      return {
        label: `Ngày ${day}`,
        shortLabel: `${day}`,
        value,
      };
    });
  }

  if (range === 'year') {
    return Array.from({ length: 12 }, (_, index) => {
      const value = entries.filter((entry) => parseDateKey(entry.date).getMonth() === index).length;

      return {
        label: `Tháng ${index + 1}`,
        shortLabel: `T${index + 1}`,
        value,
      };
    });
  }

  if (entries.length === 0) {
    return [];
  }

  const sortedEntries = [...entries].sort((left, right) => left.date.localeCompare(right.date));
  const firstDate = parseDateKey(sortedEntries[0].date);
  const lastDate = parseDateKey(sortedEntries[sortedEntries.length - 1].date);
  const points: TrendPoint[] = [];

  let cursor = new Date(firstDate.getFullYear(), firstDate.getMonth(), 1);
  const end = new Date(lastDate.getFullYear(), lastDate.getMonth(), 1);

  while (cursor <= end) {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const value = entries.filter((entry) => {
      const date = parseDateKey(entry.date);
      return date.getFullYear() === year && date.getMonth() === month;
    }).length;

    points.push({
      label: `Tháng ${month + 1}/${year}`,
      shortLabel: `${month + 1}/${String(year).slice(-2)}`,
      value,
    });

    cursor = new Date(year, month + 1, 1);
  }

  return points;
}
