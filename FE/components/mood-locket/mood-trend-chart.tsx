import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { type TrendPoint } from '@/features/mood-locket/statistics';

type MoodTrendChartProps = {
  points: TrendPoint[];
};

export function MoodTrendChart({ points }: MoodTrendChartProps) {
  if (points.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>Chưa có dữ liệu để dựng xu hướng.</Text>
      </View>
    );
  }

  const width = 320;
  const height = 180;
  const paddingHorizontal = 20;
  const paddingTop = 18;
  const paddingBottom = 24;
  const chartWidth = width - paddingHorizontal * 2;
  const chartHeight = height - paddingTop - paddingBottom;
  const maxValue = Math.max(...points.map((point) => point.value), 1);

  const polylinePoints = points
    .map((point, index) => {
      const x = paddingHorizontal + (index / Math.max(points.length - 1, 1)) * chartWidth;
      const y = paddingTop + chartHeight - (point.value / maxValue) * chartHeight;
      return `${x},${y}`;
    })
    .join(' ');

  const visibleLabelStep = Math.max(1, Math.ceil(points.length / 6));

  return (
    <View style={styles.wrapper}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {[0, 0.5, 1].map((ratio) => {
          const y = paddingTop + chartHeight * ratio;
          return <Line key={ratio} x1={paddingHorizontal} x2={width - paddingHorizontal} y1={y} y2={y} stroke="#312F39" strokeWidth={1} />;
        })}

        <Polyline fill="none" points={polylinePoints} stroke="#83BEFF" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />

        {points.map((point, index) => {
          const x = paddingHorizontal + (index / Math.max(points.length - 1, 1)) * chartWidth;
          const y = paddingTop + chartHeight - (point.value / maxValue) * chartHeight;

          return <Circle key={`${point.label}-${index}`} cx={x} cy={y} r={4.5} fill="#DFF1FF" stroke="#83BEFF" strokeWidth={2} />;
        })}
      </Svg>

      <View style={styles.labelRow}>
        {points.map((point, index) => (
          <Text key={`${point.shortLabel}-${index}`} style={styles.labelText}>
            {index % visibleLabelStep === 0 || index === points.length - 1 ? point.shortLabel : ' '}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  labelText: {
    flex: 1,
    color: '#7E97B2',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyWrap: {
    minHeight: 180,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#302D37',
    backgroundColor: '#1E1C24',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    color: '#8C8798',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
});
