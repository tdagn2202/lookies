import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

type DashboardHeaderProps = {
  totalEntries: number;
  thisMonthEntries: number;
  selectedMoodLabel?: string;
};

export function DashboardHeader({
  totalEntries,
  thisMonthEntries,
  selectedMoodLabel,
}: DashboardHeaderProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.greeting}>Chạm vào hôm nay để lưu cảm xúc</Text>
          <Text style={styles.title}>Moodies Locket</Text>
        </View>
        <View style={styles.avatar}>
          <Ionicons name="sparkles" size={28} color="#D5E8FF" />
        </View>
      </View>

      <View style={styles.chipsRow}>
        <View style={styles.chip}>
          <Ionicons name="images-outline" size={15} color="#FF98B1" />
          <Text style={styles.chipText}>{totalEntries} khoảnh khắc</Text>
        </View>
        <View style={styles.chipSecondary}>
          <Text style={styles.chipSecondaryText}>{selectedMoodLabel ?? 'Locket tháng này'}</Text>
        </View>
        <View style={styles.chipThird}>
          <Ionicons name="flame-outline" size={14} color="#FF9620" />
          <Text style={styles.chipThirdText}>9</Text>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <View style={[styles.summaryIcon, { backgroundColor: '#272F47' }]}>
            <Ionicons name="calendar-clear-outline" size={18} color="#8DBBFF" />
          </View>
          <Text style={styles.summaryValue}>{thisMonthEntries}</Text>
          <Text style={styles.summaryLabel}>lần check-in tháng này</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={[styles.summaryIcon, { backgroundColor: '#34263A' }]}>
            <Ionicons name="heart-outline" size={18} color="#F6A3FF" />
          </View>
          <Text style={styles.summaryValue}>{selectedMoodLabel ?? 'Bình yên'}</Text>
          <Text style={styles.summaryLabel}>mood đang nổi bật</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleBlock: {
    flex: 1,
    paddingRight: 12,
  },
  greeting: {
    color: '#A4A2B3',
    fontSize: 15,
    marginBottom: 8,
  },
  title: {
    color: '#FAF7FF',
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#293652',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#40527A',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#31222B',
  },
  chipSecondary: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#242538',
  },
  chipThird: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#2E231A',
  },
  chipText: {
    color: '#FF9AA4',
    fontSize: 13,
    fontWeight: '700',
  },
  chipThirdText: {
    color: '#FFC16F',
    fontSize: 13,
    fontWeight: '800',
  },
  chipSecondaryText: {
    color: '#FFDA80',
    fontSize: 13,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#24232C',
    borderRadius: 24,
    padding: 14,
    minHeight: 112,
    justifyContent: 'space-between',
  },
  summaryIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryValue: {
    color: '#FBFAFF',
    fontSize: 17,
    fontWeight: '800',
  },
  summaryLabel: {
    color: '#9B98A8',
    fontSize: 13,
  },
});
