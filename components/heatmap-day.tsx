/**
 * HeatmapDay: A single day cell in the heatmap calendar.
 *
 * Memoized for performance since we render 365+ of these.
 * Shows mood color and handles tap to view/edit that day.
 */

import * as Haptics from 'expo-haptics';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { getMoodColor } from '@/constants/theme';
import type { MoodLevel } from '@/types/check-in';
import { isToday } from '@/utils/dates';

type HeatmapDayProps = {
  dateKey: string;
  level?: MoodLevel;
  isDark: boolean;
  onPress: (dateKey: string) => void;
  size?: number;
};

function HeatmapDayComponent({
  dateKey,
  level,
  isDark,
  onPress,
  size = 14,
}: HeatmapDayProps) {
  const color = getMoodColor(level, isDark);
  const today = isToday(dateKey);

  const handlePress = () => {
    Haptics.selectionAsync();
    onPress(dateKey);
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.cell,
        {
          width: size,
          height: size,
          backgroundColor: color,
          borderRadius: size * 0.2,
        },
        today && styles.today,
      ]}
    />
  );
}

// Memoize to prevent unnecessary re-renders
// Only re-render if the actual data changes
export const HeatmapDay = memo(HeatmapDayComponent, (prev, next) => {
  return (
    prev.dateKey === next.dateKey &&
    prev.level === next.level &&
    prev.isDark === next.isDark &&
    prev.size === next.size
  );
});

const styles = StyleSheet.create({
  cell: {
    // No margin - parent handles spacing
  },
  today: {
    // Ring around today's cell
    borderWidth: 2,
    borderColor: '#0a7ea4',
  },
});

