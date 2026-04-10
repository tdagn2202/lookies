import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

type StatisticSummaryCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBackgroundColor: string;
  title: string;
  value: string;
  accentColor?: string;
  subtitle?: string;
  variant?: 'default' | 'emphasis';
};

export function StatisticSummaryCard({
  icon,
  iconColor,
  iconBackgroundColor,
  title,
  value,
  accentColor = '#FBFAFF',
  subtitle,
  variant = 'default',
}: StatisticSummaryCardProps) {
  const isEmphasis = variant === 'emphasis';

  return (
    <View style={[styles.card, isEmphasis && styles.cardEmphasis]}>
      <View style={[styles.iconWrap, { backgroundColor: iconBackgroundColor }, isEmphasis && styles.iconWrapEmphasis]}>
        <Ionicons name={icon} size={isEmphasis ? 20 : 17} color={iconColor} />
      </View>
      <Text style={[styles.title, isEmphasis && styles.titleEmphasis]}>{title}</Text>
      <Text style={[styles.value, isEmphasis && styles.valueEmphasis, { color: accentColor }]}>{value}</Text>
      {subtitle ? <Text style={[styles.subtitle, isEmphasis && styles.subtitleEmphasis]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 104,
    borderRadius: 24,
    backgroundColor: '#211F28',
    padding: 14,
    gap: 6,
    justifyContent: 'space-between',
  },
  cardEmphasis: {
    minHeight: 116,
    backgroundColor: '#232B38',
    borderWidth: 1,
    borderColor: '#395274',
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapEmphasis: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  title: {
    color: '#9D98AB',
    fontSize: 13,
    fontWeight: '600',
  },
  titleEmphasis: {
    color: '#B4C8E6',
  },
  value: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: '800',
  },
  valueEmphasis: {
    fontSize: 28,
    lineHeight: 34,
  },
  subtitle: {
    color: '#8F899C',
    fontSize: 12,
    lineHeight: 16,
  },
  subtitleEmphasis: {
    color: '#9DB8D8',
  },
});
