/**
 * HeatmapGrid: Vertical year calendar visualization.
 *
 * Layout:
 * - 7 columns (Sunday through Saturday)
 * - ~52 rows (weeks of the year)
 * - Visual gaps between months
 * - Vertically scrollable
 * - Auto-scrolls to current date on mount
 *
 * This creates a natural mobile-friendly layout where you scroll
 * down through the year, with each row being a week.
 */

import { useEffect, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { HeatmapDay } from '@/components/heatmap-day';
import { ThemedText } from '@/components/themed-text';
import type { CheckInStore } from '@/types/check-in';
import { formatDateKey, getCurrentMonth, getCurrentYear, parseDateKey } from '@/utils/dates';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type HeatmapGridProps = {
  year: number;
  checkIns: CheckInStore;
  isDark: boolean;
  onDayPress: (dateKey: string) => void;
  cellSize?: number;
};

type WeekData = {
  weekIndex: number;
  days: (string | null)[]; // 7 slots (Sun-Sat), null for empty cells
  month: number; // The primary month this week belongs to (for grouping)
};

type MonthGroup = {
  month: number;
  weeks: WeekData[];
};

/**
 * Build the grid data for a year, grouped by month.
 */
function buildYearGrid(year: number): MonthGroup[] {
  const allWeeks: WeekData[] = [];
  
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  
  let currentWeek: (string | null)[] = new Array(7).fill(null);
  let weekIndex = 0;
  let weekMonth = 0; // Track which month the week primarily belongs to
  
  const current = new Date(startDate);
  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    const dateKey = formatDateKey(current);
    const currentMonth = current.getMonth();
    
    // If starting a new week (Sunday) and have data in current week
    if (dayOfWeek === 0 && currentWeek.some(d => d !== null)) {
      allWeeks.push({ weekIndex, days: currentWeek, month: weekMonth });
      weekIndex++;
      currentWeek = new Array(7).fill(null);
      weekMonth = currentMonth;
    }
    
    // Track the month (use the month of the majority of days, or first non-null)
    if (currentWeek.filter(d => d !== null).length === 0) {
      weekMonth = currentMonth;
    }
    
    currentWeek[dayOfWeek] = dateKey;
    current.setDate(current.getDate() + 1);
  }
  
  // Don't forget the last week
  if (currentWeek.some(d => d !== null)) {
    allWeeks.push({ weekIndex, days: currentWeek, month: weekMonth });
  }
  
  // Group weeks by month
  const monthGroups: MonthGroup[] = [];
  let currentGroup: MonthGroup | null = null;
  
  for (const week of allWeeks) {
    // Determine the dominant month for this week (most days in which month)
    const monthCounts = new Map<number, number>();
    week.days.forEach(dateKey => {
      if (dateKey) {
        const m = parseDateKey(dateKey).getMonth();
        monthCounts.set(m, (monthCounts.get(m) || 0) + 1);
      }
    });
    
    let dominantMonth = week.month;
    let maxCount = 0;
    monthCounts.forEach((count, month) => {
      if (count > maxCount) {
        maxCount = count;
        dominantMonth = month;
      }
    });
    
    if (!currentGroup || currentGroup.month !== dominantMonth) {
      currentGroup = { month: dominantMonth, weeks: [] };
      monthGroups.push(currentGroup);
    }
    currentGroup.weeks.push(week);
  }
  
  return monthGroups;
}

export function HeatmapGrid({
  year,
  checkIns,
  isDark,
  onDayPress,
  cellSize = 40,
}: HeatmapGridProps) {
  const scrollRef = useRef<ScrollView>(null);
  const monthGroups = useMemo(() => buildYearGrid(year), [year]);
  
  const cellSpacing = 4;
  const totalCellSize = cellSize + cellSpacing;
  const gridWidth = 7 * totalCellSize;
  
  // Calculate heights for scroll positioning
  const monthLabelHeight = 24; // fontSize 16 + some padding
  const monthGap = 16; // gap between month groups
  const weekRowHeight = totalCellSize;
  const monthGroupGap = 8; // gap between label and weeks
  
  // Auto-scroll to current month when viewing current year
  useEffect(() => {
    if (year !== getCurrentYear()) return;
    
    const currentMonth = getCurrentMonth();
    
    // Calculate Y offset to scroll to
    let yOffset = 0;
    for (const group of monthGroups) {
      if (group.month === currentMonth) {
        // Found current month - scroll to show it with some padding above
        // Subtract some space so it's not at the very top
        yOffset = Math.max(0, yOffset - 50);
        break;
      }
      // Add this month group's height
      yOffset += monthLabelHeight + monthGroupGap;
      yOffset += group.weeks.length * weekRowHeight;
      yOffset += monthGap;
    }
    
    // Scroll after a brief delay to ensure layout is complete
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: yOffset, animated: false });
    }, 100);
  }, [year, monthGroups]);
  
  return (
    <ScrollView
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}>
      <View style={[styles.container, { width: gridWidth }]}>
        {monthGroups.map((group) => (
          <View key={group.month} style={styles.monthGroup}>
            {/* Month label */}
            <ThemedText style={styles.monthLabel}>
              {MONTH_LABELS[group.month]}
            </ThemedText>
            
            {/* Weeks in this month */}
            <View style={styles.weeksContainer}>
              {group.weeks.map((week) => (
                <View key={week.weekIndex} style={styles.weekRow}>
                  {week.days.map((dateKey, dayIdx) => (
                    <View
                      key={dayIdx}
                      style={{
                        width: totalCellSize,
                        height: totalCellSize,
                        padding: cellSpacing / 2,
                      }}>
                      {dateKey ? (
                        <HeatmapDay
                          dateKey={dateKey}
                          level={checkIns[dateKey]?.level}
                          isDark={isDark}
                          onPress={onDayPress}
                          size={cellSize}
                        />
                      ) : (
                        <View
                          style={{
                            width: cellSize,
                            height: cellSize,
                            borderRadius: cellSize * 0.2,
                          }}
                        />
                      )}
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  container: {
    gap: 16,
  },
  monthGroup: {
    gap: 8,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.7,
    paddingLeft: 4,
  },
  weeksContainer: {
    gap: 0,
  },
  weekRow: {
    flexDirection: 'row',
  },
});
