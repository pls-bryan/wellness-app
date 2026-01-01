/**
 * Heatmap Screen: Year visualization with toggle between views.
 *
 * Two view modes:
 * - Year view: Compact 365-day grid (all days at a glance)
 * - Month view: Scrollable calendar grouped by month
 */

import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DayDetailModal } from '@/components/day-detail-modal';
import { HeatmapGrid } from '@/components/heatmap-grid';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { YearGrid } from '@/components/year-grid';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  deleteCheckIn,
  loadCheckIns,
  saveCheckIn,
} from '@/storage/check-ins';
import type { CheckInStore, MoodLevel } from '@/types/check-in';
import { getCurrentYear } from '@/utils/dates';

type ViewMode = 'year' | 'month';

export default function HeatmapScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const themeColors = Colors[isDark ? 'dark' : 'light'];

  const [viewMode, setViewMode] = useState<ViewMode>('year');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const [year, setYear] = useState(getCurrentYear());

  // Spin animation for loading
  useEffect(() => {
    if (isTransitioning) {
      spinAnim.setValue(0);
      Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [isTransitioning]);

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  const [checkIns, setCheckIns] = useState<CheckInStore>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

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

  const handleDayPress = (dateKey: string) => {
    setSelectedDate(dateKey);
    setModalVisible(true);
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setSelectedDate(null);
  };

  const handleSave = async (dateKey: string, level: MoodLevel, note?: string) => {
    const checkIn = await saveCheckIn(dateKey, level, note);
    if (checkIn) {
      setCheckIns((prev) => ({ ...prev, [dateKey]: checkIn }));
    }
  };

  const handleDelete = async (dateKey: string) => {
    const success = await deleteCheckIn(dateKey);
    if (success) {
      setCheckIns((prev) => {
        const next = { ...prev };
        delete next[dateKey];
        return next;
      });
    }
  };

  const handlePrevYear = () => setYear((y) => y - 1);
  const handleNextYear = () => setYear((y) => y + 1);
  const currentYear = getCurrentYear();

  const handleViewModeChange = (newMode: ViewMode) => {
    if (viewMode === newMode) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    // Show loading when switching to month view (grid will signal when ready)
    if (newMode === 'month') {
      setIsTransitioning(true);
    }
    setViewMode(newMode);
  };

  const handleMonthGridReady = () => {
    setIsTransitioning(false);
  };

  // Count check-ins for the displayed year
  const yearCheckInCount = Object.keys(checkIns).filter(
    (dateKey) => dateKey.startsWith(String(year))
  ).length;

  // Calculate days left in year
  const today = new Date();
  const endOfYear = new Date(year, 11, 31);
  const daysLeft = year === currentYear
    ? Math.ceil((endOfYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <ThemedView
      style={[
        styles.container,
        { paddingTop: insets.top + 16 },
      ]}>
      {/* Header with year selector and toggle */}
      <View style={styles.header}>
        {/* Spacer to balance the toggle */}
        <View style={styles.toggleContainer} />

        {/* Year selector - center */}
        <View style={styles.yearSelector}>
          <Pressable onPress={handlePrevYear} style={styles.yearButton}>
            <ThemedText style={styles.yearButtonText}>←</ThemedText>
          </Pressable>
          <View style={styles.yearInfo}>
            <ThemedText type="title">{year}</ThemedText>
          </View>
          <Pressable
            onPress={handleNextYear}
            style={styles.yearButton}
            disabled={year >= currentYear}>
            <ThemedText
              style={[
                styles.yearButtonText,
                year >= currentYear && styles.disabled,
              ]}>
              →
            </ThemedText>
          </Pressable>
        </View>

        {/* View mode toggle - top right */}
        <View
          style={[
            styles.toggleContainer,
            { backgroundColor: isDark ? '#2a2d30' : '#e8e8e8' },
          ]}>
          <Pressable
            onPress={() => handleViewModeChange('month')}
            style={[
              styles.toggleOption,
              viewMode === 'month' && [
                styles.toggleOptionActive,
                { backgroundColor: isDark ? '#444' : '#fff' },
              ],
            ]}>
            <ThemedText
              style={[
                styles.toggleOptionText,
                viewMode === 'month' && styles.toggleOptionTextActive,
              ]}>
              Month
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={() => handleViewModeChange('year')}
            style={[
              styles.toggleOption,
              viewMode === 'year' && [
                styles.toggleOptionActive,
                { backgroundColor: isDark ? '#444' : '#fff' },
              ],
            ]}>
            <ThemedText
              style={[
                styles.toggleOptionText,
                viewMode === 'year' && styles.toggleOptionTextActive,
              ]}>
              Year
            </ThemedText>
          </Pressable>
        </View>
      </View>

      {/* Grid - either year or month view */}
      <View style={styles.gridContainer}>
        {viewMode === 'year' ? (
          <YearGrid
            year={year}
            checkIns={checkIns}
            isDark={isDark}
            onDayPress={handleDayPress}
          />
        ) : (
          <>
            <HeatmapGrid
              year={year}
              checkIns={checkIns}
              isDark={isDark}
              onDayPress={handleDayPress}
              onReady={handleMonthGridReady}
            />
            {/* Loading overlay while grid positions itself */}
            {isTransitioning && (
              <View style={[styles.loadingOverlay, { backgroundColor: isDark ? '#151718' : '#fff' }]}>
                <Animated.View
                  style={[
                    styles.spinner,
                    {
                      borderColor: isDark ? '#666' : '#999',
                      borderRightColor: 'transparent',
                      transform: [{ rotate: spinInterpolate }],
                    },
                  ]}
                />
              </View>
            )}
          </>
        )}
      </View>

      {/* Footer stats - only show in year view */}
      {viewMode === 'year' && !isTransitioning && (
        <View style={styles.footer}>
          {year === currentYear && daysLeft > 0 && (
            <ThemedText style={styles.daysLeft}>
              <ThemedText style={styles.daysLeftNumber}>{daysLeft}d left</ThemedText>
              {' · '}
              {yearCheckInCount > 0
                ? `${Math.round((yearCheckInCount / (365 - daysLeft)) * 100)}%`
                : '0%'}
            </ThemedText>
          )}
        </View>
      )}

      {/* Day detail modal */}
      <DayDetailModal
        visible={modalVisible}
        dateKey={selectedDate}
        checkIn={selectedDate ? checkIns[selectedDate] : undefined}
        isDark={isDark}
        onClose={handleModalClose}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  toggleContainer: {
    width: 56,
    height: 72,
    borderRadius: 12,
    padding: 4,
    flexDirection: 'column',
    gap: 4,
  },
  toggleOption: {
    flex: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleOptionActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleOptionText: {
    fontSize: 11,
    fontWeight: '500',
    opacity: 0.5,
  },
  toggleOptionTextActive: {
    opacity: 1,
    fontWeight: '700',
  },
  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  yearButton: {
    padding: 8,
  },
  yearButtonText: {
    fontSize: 24,
    fontWeight: '600',
  },
  yearInfo: {
    alignItems: 'center',
    minWidth: 80,
  },
  disabled: {
    opacity: 0.3,
  },
  gridContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2.5,
    // ~70% of circle: top, right, left colored - bottom transparent
    borderRightColor: 'transparent',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  daysLeft: {
    fontSize: 14,
    opacity: 0.6,
  },
  daysLeftNumber: {
    color: '#e57373',
    fontWeight: '600',
    opacity: 1,
  },
});
