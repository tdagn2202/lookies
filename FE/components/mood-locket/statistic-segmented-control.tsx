import { Pressable, StyleSheet, Text, View } from 'react-native';

type StatisticSegmentedControlProps<T extends string> = {
  options: { label: string; value: T }[];
  value: T;
  onChange: (nextValue: T) => void;
};

export function StatisticSegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: StatisticSegmentedControlProps<T>) {
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const isActive = option.value === value;

        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.option, isActive && styles.optionActive]}>
            <Text style={[styles.optionText, isActive && styles.optionTextActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#201F27',
    borderRadius: 28,
    padding: 6,
    gap: 6,
  },
  option: {
    flex: 1,
    minHeight: 40,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  optionActive: {
    backgroundColor: '#79B5F6',
  },
  optionText: {
    color: '#9792A5',
    fontSize: 16,
    fontWeight: '800',
  },
  optionTextActive: {
    color: '#FFFFFF',
  },
});
