import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type MoodEntry } from '@/features/mood-locket/types';

type CalendarDayCellProps = {
  dateNumber: number;
  entries: MoodEntry[];
  isCurrentMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  onPress: () => void;
};

export function CalendarDayCell({
  dateNumber,
  entries,
  isCurrentMonth,
  isSelected,
  isToday,
  onPress,
}: CalendarDayCellProps) {
  const visibleEntries = entries.slice(0, 3);

  if (!isCurrentMonth) {
    return <View style={styles.emptySlot} />;
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        isSelected && styles.cardSelected,
        pressed && styles.cardPressed,
      ]}>
      <View style={styles.visualArea}>
        {visibleEntries.length === 0 ? (
          <View style={[styles.placeholder, isSelected && styles.placeholderSelected]} />
        ) : (
          <View style={styles.stack}>
            {visibleEntries.map((entry, index) => (
              <View
                key={entry.id}
                style={[
                  styles.photoFrame,
                  {
                    zIndex: visibleEntries.length - index,
                    transform: [
                      { translateX: index * 6 - 6 },
                      { translateY: index * 4 },
                      { rotate: `${(index - 1) * 7}deg` },
                    ],
                  },
                ]}>
                <Image source={{ uri: entry.imageUri }} style={styles.photo} contentFit="cover" />
              </View>
            ))}
          </View>
        )}
      </View>

      <Text style={[styles.dayNumber, isSelected && styles.dayNumberSelected]}>
        {dateNumber}
      </Text>
      {isToday ? <View style={styles.todayDot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  emptySlot: {
    width: '14.2857%',
    height: 80,
  },
  card: {
    width: '14.2857%',
    height: 80,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 1,
  },
  cardSelected: {
    transform: [{ translateY: -2 }],
  },
  cardPressed: {
    opacity: 0.85,
  },
  visualArea: {
    width: 48,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3F3D48',
    backgroundColor: '#282732',
  },
  placeholderSelected: {
    borderColor: '#7EB7FF',
    backgroundColor: '#2A3347',
  },
  stack: {
    width: 48,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoFrame: {
    position: 'absolute',
    width: 34,
    height: 42,
    padding: 2.5,
    backgroundColor: '#F7F3FF',
    borderRadius: 10,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  dayNumber: {
    marginTop: 8,
    color: '#8E8A9A',
    fontSize: 13,
    fontWeight: '500',
  },
  dayNumberSelected: {
    color: '#85B9FF',
    fontSize: 15,
    fontWeight: '800',
  },
  todayDot: {
    marginTop: 3,
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#73AFFF',
  },
});
