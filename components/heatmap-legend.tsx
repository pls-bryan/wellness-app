/**
 * HeatmapLegend: Shows the color key for the heatmap.
 *
 * Accessibility feature - helps users understand what colors mean.
 * Shows: No data → Low → Neutral → High
 */

import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useMoodColors } from '@/contexts/theme-context';
import { MoodColors } from '@/constants/theme';

type HeatmapLegendProps = {
  isDark: boolean;
};

export function HeatmapLegend({ isDark }: HeatmapLegendProps) {
  const moodColors = useMoodColors();
  const emptyColor = isDark ? MoodColors.emptyDark : MoodColors.empty;

  return (
    <View style={styles.container}>
      <ThemedText style={styles.label}>Less</ThemedText>
      <View style={styles.colors}>
        <View style={[styles.box, { backgroundColor: emptyColor }]} />
        <View style={[styles.box, { backgroundColor: moodColors.low }]} />
        <View style={[styles.box, { backgroundColor: moodColors.neutral }]} />
        <View style={[styles.box, { backgroundColor: moodColors.high }]} />
      </View>
      <ThemedText style={styles.label}>More</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
  },
  colors: {
    flexDirection: 'row',
    gap: 3,
  },
  box: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  label: {
    fontSize: 12,
    opacity: 0.6,
  },
});

