import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { type MoodBreakdownItem } from '@/features/mood-locket/statistics';

type MoodDonutChartProps = {
  data: MoodBreakdownItem[];
  centerLabel: string;
  centerValue: string;
  centerCaption: string;
};

export function MoodDonutChart({
  data,
  centerLabel,
  centerValue,
  centerCaption,
}: MoodDonutChartProps) {
  const size = 248;
  const strokeWidth = 34;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <View style={styles.wrapper}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#2E2B36"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {data.map((item) => {
            const segmentLength = (item.percentage / 100) * circumference;
            const element = (
              <Circle
                key={item.mood}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={item.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                strokeDashoffset={-offset}
                fill="none"
              />
            );

            offset += segmentLength;
            return element;
          })}
        </G>
      </Svg>

      <View pointerEvents="none" style={styles.centerContent}>
        <Text style={styles.centerLabel}>{centerLabel}</Text>
        <Text style={styles.centerValue}>{centerValue}</Text>
        <Text style={styles.centerCaption}>{centerCaption}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  centerLabel: {
    color: '#8F899C',
    fontSize: 15,
    fontWeight: '600',
  },
  centerValue: {
    color: '#F6FAFF',
    fontSize: 22,
    fontWeight: '800',
  },
  centerCaption: {
    color: '#8BA6BF',
    fontSize: 14,
    fontWeight: '700',
  },
});
