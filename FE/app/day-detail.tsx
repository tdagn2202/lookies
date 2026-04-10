import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { DayDetailSheet } from '@/components/mood-locket/day-detail-sheet';
import { useMoodLocket } from '@/providers/mood-locket-provider';

export default function DayDetailModal() {
  const router = useRouter();
  const params = useLocalSearchParams<{ dateKey?: string }>();
  const { entries } = useMoodLocket();
  const dateKey = typeof params.dateKey === 'string' ? params.dateKey : '';
  const dayEntries = entries
    .filter((entry) => entry.date === dateKey)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  return (
    <View style={styles.screen}>
      <Pressable style={styles.backdrop} onPress={() => router.back()} />
      <View style={styles.sheetContainer}>
        <DayDetailSheet dateKey={dateKey} entries={dayEntries} onClose={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(9, 9, 14, 0.52)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetContainer: {
    height: '65%',
    overflow: 'hidden',
  },
});
