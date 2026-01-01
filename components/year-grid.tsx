/**
 * YearGrid: Compact 365-day year visualization.
 *
 * Shows all days of the year in a single view:
 * - Past tracked days: Full colored circles (mood color)
 * - Past untracked days: Full white circles (day passed)
 * - Future days: Small grey dots (upcoming)
 * - Today: highlighted ring
 */

import * as Haptics from 'expo-haptics';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useMoodColors } from '@/contexts/theme-context';
import type { CheckInStore, MoodLevel } from '@/types/check-in';
import { formatDateKey, getTodayKey } from '@/utils/dates';

// Past days are shown at 70% of cell size, future at 35%
const PAST_DOT_SCALE = 0.7;
const FUTURE_DOT_SCALE = 0.35;

type YearGridProps = {
  year: number;
  checkIns: CheckInStore;
  isDark: boolean;
  onDayPress: (dateKey: string) => void;
};

type DayData = {
  dateKey: string;
  isPast: boolean;
  isToday: boolean;
  level?: MoodLevel;
};

/**
 * Build array of all days in a year with their state
 */
function buildYearDays(year: number, checkIns: CheckInStore): DayData[] {
  const days: DayData[] = [];
  const today = getTodayKey();
  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);

  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  const current = new Date(startDate);

  while (current <= endDate) {
    const dateKey = formatDateKey(current);
    const isPast = current < todayDate;
    const isToday = dateKey === today;

    days.push({
      dateKey,
      isPast: isPast || isToday,
      isToday,
      level: checkIns[dateKey]?.level,
    });

    current.setDate(current.getDate() + 1);
  }

  return days;
}

/**
 * Individual day cell component
 */
const DayCell = memo(function DayCell({
  day,
  cellSize,
  isDark,
  onPress,
  moodColors,
}: {
  day: DayData;
  cellSize: number;
  isDark: boolean;
  onPress: (dateKey: string) => void;
  moodColors: { low: string; neutral: string; high: string };
}) {
  const handlePress = () => {
    Haptics.selectionAsync();
    onPress(day.dateKey);
  };

  // Determine size and appearance
  let dotSize: number;
  let backgroundColor: string;
  let borderWidth = 0;
  let borderColor: string | undefined;

  if (day.isPast) {
    // Past days are scaled circles
    dotSize = cellSize * PAST_DOT_SCALE;
    
    if (day.level !== undefined) {
      // Tracked day - use mood color
      backgroundColor = day.level === -1
        ? moodColors.low
        : day.level === 0
        ? moodColors.neutral
        : moodColors.high;
    } else {
      // Untracked past day - white/light circle (day passed)
      backgroundColor = isDark ? '#ffffff' : '#1a1a1a';
    }
  } else {
    // Future days are smaller grey dots
    dotSize = cellSize * FUTURE_DOT_SCALE;
    backgroundColor = isDark ? '#4a4a4a' : '#b0b0b0';
  }

  // Today highlight
  if (day.isToday) {
    borderWidth = 2;
    borderColor = '#0a7ea4';
  }

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.cell,
        {
          width: cellSize,
          height: cellSize,
        },
      ]}>
      <View
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor,
            borderWidth,
            borderColor,
          },
        ]}
      />
    </Pressable>
  );
});

export function YearGrid({ year, checkIns, isDark, onDayPress }: YearGridProps) {
  const { width: screenWidth } = useWindowDimensions();
  const moodColors = useMoodColors();

  // Calculate grid dimensions to fit all 365 days
  // Using ~17 columns to create a nice compact grid
  const columns = 17;
  const padding = 24;
  const availableWidth = screenWidth - padding * 2;
  const gap = 4;
  const cellSize = Math.floor((availableWidth - (columns - 1) * gap) / columns);

  const days = useMemo(() => buildYearDays(year, checkIns), [year, checkIns]);

  // Split days into rows
  const rows: DayData[][] = [];
  for (let i = 0; i < days.length; i += columns) {
    rows.push(days.slice(i, i + columns));
  }

  return (
    <View style={[styles.container, { paddingHorizontal: padding }]}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={[styles.row, { gap }]}>
          {row.map((day) => (
            <DayCell
              key={day.dateKey}
              day={day}
              cellSize={cellSize}
              isDark={isDark}
              onPress={onDayPress}
              moodColors={moodColors}
            />
          ))}
          {/* Fill remaining cells in last row */}
          {row.length < columns &&
            Array(columns - row.length)
              .fill(null)
              .map((_, i) => (
                <View key={`empty-${i}`} style={{ width: cellSize, height: cellSize }} />
              ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    // Dot/circle styling applied inline
  },
});
