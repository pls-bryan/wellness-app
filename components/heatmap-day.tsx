/**
 * HeatmapDay: A single day cell in the heatmap calendar.
 *
 * Memoized for performance since we render 365+ of these.
 * Shows mood color and handles tap to view/edit that day.
 */

import * as Haptics from 'expo-haptics';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useMoodColor } from '@/contexts/theme-context';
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
  const getMoodColor = useMoodColor();
  const color = getMoodColor(level);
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

// Note: We can't easily memoize by palette since it comes from context
// The palette changes should be rare, so re-rendering is acceptable
export const HeatmapDay = memo(HeatmapDayComponent);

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

