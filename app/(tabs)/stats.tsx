/**
 * Stats Screen: Analytics view of check-in data.
 *
 * Shows:
 * - View mode selector (Month / Year / All Time)
 * - Date navigation (arrows for month, inline year picker)
 * - Proportional bar chart of mood distribution
 * - Total days logged / possible days
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatsBar } from '@/components/stats-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { YearPickerInline } from '@/components/year-picker-inline';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { loadCheckIns } from '@/storage/check-ins';
import type { CheckInStore } from '@/types/check-in';
import {
  getCurrentMonth,
  getCurrentYear,
  getMonthDateKeys,
  getYearDateKeys,
} from '@/utils/dates';

type ViewMode = 'month' | 'year' | 'all';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function StatsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const themeColors = Colors[isDark ? 'dark' : 'light'];

  const [checkIns, setCheckIns] = useState<CheckInStore>({});
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedYear, setSelectedYear] = useState(getCurrentYear());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  // Load check-ins when screen focuses
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const data = await loadCheckIns();
    setCheckIns(data);
  };

  // Find the user's first check-in date (when they started using the app)
  const firstCheckInDate = useMemo(() => {
    const dates = Object.keys(checkIns).sort();
    return dates.length > 0 ? dates[0] : null;
  }, [checkIns]);

  // Calculate stats based on view mode
  const stats = useMemo(() => {
    // If no check-ins yet, return zeros
    if (!firstCheckInDate) {
      return { low: 0, neutral: 0, high: 0, logged: 0, possibleDays: 0 };
    }

    let dateKeys: string[];
    
    if (viewMode === 'month') {
      dateKeys = getMonthDateKeys(selectedYear, selectedMonth);
    } else if (viewMode === 'year') {
      dateKeys = getYearDateKeys(selectedYear);
    } else {
      // All time - generate dates from first check-in year to current year
      const firstYear = parseInt(firstCheckInDate.split('-')[0], 10);
      const currentYear = getCurrentYear();
      dateKeys = [];
      for (let year = firstYear; year <= currentYear; year++) {
        dateKeys.push(...getYearDateKeys(year));
      }
    }
    
    // Today's date string for comparison
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    // Filter to only count days that are:
    // 1. >= first check-in date (user wasn't using app before)
    // 2. <= today (can't log future days)
    const validDateKeys = dateKeys.filter(
      (dk) => dk >= firstCheckInDate && dk <= todayStr
    );
    
    // Count moods
    let low = 0;
    let neutral = 0;
    let high = 0;
    let logged = 0;
    
    validDateKeys.forEach((dateKey) => {
      const checkIn = checkIns[dateKey];
      if (checkIn) {
        logged++;
        if (checkIn.level === -1) low++;
        else if (checkIn.level === 0) neutral++;
        else if (checkIn.level === 1) high++;
      }
    });
    
    return { low, neutral, high, logged, possibleDays: validDateKeys.length };
  }, [checkIns, viewMode, selectedYear, selectedMonth, firstCheckInDate]);

  // Check if we're at the current month (can't go forward)
  const isCurrentMonth = selectedYear === getCurrentYear() && selectedMonth === getCurrentMonth();

  // Navigation handlers for MONTH view - just cycles months (doesn't change year)
  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isCurrentMonth) return; // Can't go to future
    if (selectedMonth === 11) {
      setSelectedMonth(0);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  // Navigation handlers for YEAR view - changes year
  const handlePrevYear = () => {
    setSelectedYear((y) => y - 1);
  };

  const handleNextYear = () => {
    if (selectedYear >= getCurrentYear()) return;
    setSelectedYear((y) => y + 1);
  };

  // Handle year selection from inline picker
  const handleYearSelect = (year: number) => {
    setSelectedYear(year);
    // If selecting current year and current month is before selected month,
    // clamp to current month
    if (year === getCurrentYear() && selectedMonth > getCurrentMonth()) {
      setSelectedMonth(getCurrentMonth());
    }
  };

  // Check if we can navigate forward in year mode
  const canGoNextYear = selectedYear < getCurrentYear();

  const completionPct = stats.possibleDays > 0
    ? Math.round((stats.logged / stats.possibleDays) * 100)
    : 0;

  return (
    <ThemedView
      style={[
        styles.container,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 },
      ]}>
      {/* View mode selector */}
      <View style={styles.modeSelector}>
        {(['month', 'year', 'all'] as ViewMode[]).map((mode) => (
          <Pressable
            key={mode}
            onPress={() => setViewMode(mode)}
            style={[
              styles.modeButton,
              {
                backgroundColor: viewMode === mode
                  ? '#0a7ea4' // Consistent blue across light/dark
                  : themeColors.card,
              },
            ]}>
            <ThemedText
              style={[
                styles.modeButtonText,
                viewMode === mode && styles.modeButtonTextActive,
              ]}>
              {mode === 'month' ? 'Month' : mode === 'year' ? 'Year' : 'All Time'}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {/* Date navigation - different for each mode */}
      <View style={styles.dateNav}>
        {viewMode === 'month' && (
          <View style={styles.monthNav}>
            <Pressable onPress={handlePrevMonth} style={styles.navButton}>
              <ThemedText style={styles.navButtonText}>←</ThemedText>
            </Pressable>
            <ThemedText type="title" style={styles.monthTitle}>
              {MONTH_NAMES[selectedMonth]}
            </ThemedText>
            <YearPickerInline
              selectedYear={selectedYear}
              isDark={isDark}
              onSelect={handleYearSelect}
            />
            <Pressable
              onPress={handleNextMonth}
              style={styles.navButton}
              disabled={isCurrentMonth}>
              <ThemedText
                style={[
                  styles.navButtonText,
                  isCurrentMonth && styles.navButtonDisabled,
                ]}>
                →
              </ThemedText>
            </Pressable>
          </View>
        )}
        
        {viewMode === 'year' && (
          <View style={styles.yearNav}>
            <Pressable onPress={handlePrevYear} style={styles.navButton}>
              <ThemedText style={styles.navButtonText}>←</ThemedText>
            </Pressable>
            <ThemedText type="title" style={styles.dateTitle}>
              {selectedYear}
            </ThemedText>
            <Pressable
              onPress={handleNextYear}
              style={styles.navButton}
              disabled={!canGoNextYear}>
              <ThemedText
                style={[
                  styles.navButtonText,
                  !canGoNextYear && styles.navButtonDisabled,
                ]}>
                →
              </ThemedText>
            </Pressable>
          </View>
        )}
        
        {viewMode === 'all' && (
          <ThemedText type="title" style={styles.dateTitle}>
            All Time
          </ThemedText>
        )}
      </View>

      {/* Stats content */}
      <View style={styles.content}>
        {/* Bar chart */}
        <View style={styles.barSection}>
          <StatsBar
            low={stats.low}
            neutral={stats.neutral}
            high={stats.high}
            isDark={isDark}
          />
        </View>

        {/* Days logged summary */}
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: themeColors.card },
          ]}>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>Days logged</ThemedText>
            <ThemedText style={styles.summaryValue}>
              {stats.logged} / {stats.possibleDays}
            </ThemedText>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${completionPct}%`,
                  backgroundColor: themeColors.tint,
                },
              ]}
            />
          </View>
          <ThemedText style={styles.completionText}>
            {completionPct}% completion
          </ThemedText>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  modeSelector: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  modeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  dateNav: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  yearNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  monthTitle: {
    textAlign: 'center',
  },
  navButton: {
    padding: 12,
  },
  navButtonText: {
    fontSize: 24,
    fontWeight: '600',
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  dateTitle: {
    textAlign: 'center',
    minWidth: 100,
  },
  content: {
    flex: 1,
    gap: 32,
  },
  barSection: {
    paddingTop: 8,
  },
  summaryCard: {
    padding: 20,
    borderRadius: 16,
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 16,
    opacity: 0.7,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  completionText: {
    fontSize: 14,
    opacity: 0.5,
    textAlign: 'center',
  },
});
