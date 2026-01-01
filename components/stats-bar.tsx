/**
 * StatsBar: Proportional horizontal bar chart showing mood distribution.
 *
 * Shows red/yellow/green segments proportional to how many days
 * had each mood level. Handles edge cases like no data gracefully.
 */

import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useMoodColors } from '@/contexts/theme-context';
import { MoodColors } from '@/constants/theme';

type StatsBarProps = {
  low: number;
  neutral: number;
  high: number;
  isDark: boolean;
};

export function StatsBar({ low, neutral, high, isDark }: StatsBarProps) {
  const moodColors = useMoodColors();
  const total = low + neutral + high;
  
  // Calculate percentages (avoid division by zero)
  const lowPct = total > 0 ? (low / total) * 100 : 0;
  const neutralPct = total > 0 ? (neutral / total) * 100 : 0;
  const highPct = total > 0 ? (high / total) * 100 : 0;
  
  const emptyColor = isDark ? MoodColors.emptyDark : MoodColors.empty;
  
  // Animated styles for smooth transitions
  const lowStyle = useAnimatedStyle(() => ({
    flex: withTiming(lowPct, { duration: 300 }),
  }));
  
  const neutralStyle = useAnimatedStyle(() => ({
    flex: withTiming(neutralPct, { duration: 300 }),
  }));
  
  const highStyle = useAnimatedStyle(() => ({
    flex: withTiming(highPct, { duration: 300 }),
  }));
  
  if (total === 0) {
    return (
      <View style={styles.container}>
        <View style={[styles.bar, { backgroundColor: emptyColor }]}>
          <ThemedText style={styles.emptyText}>No data</ThemedText>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.barContainer}>
        {lowPct > 0 && (
          <Animated.View
            style={[
              styles.segment,
              styles.segmentLeft,
              { backgroundColor: moodColors.low },
              lowStyle,
            ]}
          />
        )}
        {neutralPct > 0 && (
          <Animated.View
            style={[
              styles.segment,
              { backgroundColor: moodColors.neutral },
              neutralStyle,
            ]}
          />
        )}
        {highPct > 0 && (
          <Animated.View
            style={[
              styles.segment,
              styles.segmentRight,
              { backgroundColor: moodColors.high },
              highStyle,
            ]}
          />
        )}
      </View>
      
      {/* Legend with counts */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: moodColors.low }]} />
          <ThemedText style={styles.legendLabel}>Low</ThemedText>
          <ThemedText style={styles.legendValue}>{low}</ThemedText>
          <ThemedText style={styles.legendPct}>({Math.round(lowPct)}%)</ThemedText>
        </View>
        
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: moodColors.neutral }]} />
          <ThemedText style={styles.legendLabel}>Neutral</ThemedText>
          <ThemedText style={styles.legendValue}>{neutral}</ThemedText>
          <ThemedText style={styles.legendPct}>({Math.round(neutralPct)}%)</ThemedText>
        </View>
        
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: moodColors.high }]} />
          <ThemedText style={styles.legendLabel}>High</ThemedText>
          <ThemedText style={styles.legendValue}>{high}</ThemedText>
          <ThemedText style={styles.legendPct}>({Math.round(highPct)}%)</ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  barContainer: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 12,
    overflow: 'hidden',
  },
  bar: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segment: {
    height: '100%',
  },
  segmentLeft: {
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
  },
  segmentRight: {
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  emptyText: {
    opacity: 0.5,
    fontSize: 14,
  },
  legend: {
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 16,
    flex: 1,
  },
  legendValue: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'right',
  },
  legendPct: {
    fontSize: 14,
    opacity: 0.5,
    minWidth: 50,
  },
});



