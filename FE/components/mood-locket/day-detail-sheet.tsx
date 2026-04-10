import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { formatLongVietnameseDate } from '@/features/mood-locket/date';
import { type MoodEntry } from '@/features/mood-locket/types';

type DayDetailSheetProps = {
  dateKey: string;
  entries: MoodEntry[];
  onClose: () => void;
};

export function DayDetailSheet({ dateKey, entries, onClose }: DayDetailSheetProps) {
  return (
    <View style={styles.sheet}>
      <View style={styles.handle} />

      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{formatLongVietnameseDate(dateKey)}</Text>
          <Text style={styles.subtitle}>
            {entries.length > 0 ? `${entries.length} ảnh được lưu trong ngày này` : 'Chưa có ảnh nào cho ngày này'}
          </Text>
        </View>

        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Ionicons name="close" size={20} color="#D6D2E4" />
        </TouchableOpacity>
      </View>

      {entries.length > 0 ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {entries.map((entry) => (
            <View key={entry.id} style={styles.entryCard}>
              <Image source={{ uri: entry.imageUri }} style={styles.entryImage} contentFit="cover" />
              <View style={styles.entryContent}>
                <Text style={styles.entryMood}>{entry.mood}</Text>
                <Text style={styles.entryNote}>{entry.note}</Text>
                <Text style={styles.entryTime}>
                  {new Intl.DateTimeFormat('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }).format(new Date(entry.createdAt))}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Ngày này vẫn còn trống</Text>
          <Text style={styles.emptyText}>Chạm nút + để thêm một khoảnh khắc và biến ô lịch này thành chiếc locket nhỏ.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: '#23222D',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 18,
    flex: 1,
  },
  handle: {
    width: 56,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#4A4759',
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 16,
  },
  title: {
    color: '#FAF8FF',
    fontSize: 18,
    fontWeight: '800',
    textTransform: 'capitalize',
    marginBottom: 4,
  },
  subtitle: {
    color: '#9B98AA',
    fontSize: 13,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2E2C38',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    gap: 10,
    paddingBottom: 6,
  },
  entryCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#2B2A34',
    borderRadius: 18,
    padding: 9,
  },
  entryImage: {
    width: 68,
    height: 84,
    borderRadius: 14,
  },
  entryContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  entryMood: {
    color: '#F8F4FF',
    fontSize: 15,
    fontWeight: '800',
  },
  entryNote: {
    color: '#C5C1D1',
    fontSize: 13,
    lineHeight: 18,
  },
  entryTime: {
    color: '#82B6FF',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    minHeight: 126,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: '#FBF8FF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyText: {
    color: '#A7A3B6',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
});
