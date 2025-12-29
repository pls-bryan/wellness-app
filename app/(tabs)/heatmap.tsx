/**
 * Heatmap Screen: Year calendar visualization of check-ins.
 *
 * Shows a GitHub-style contribution graph for the current year.
 * Tap any day to view details or add/edit a check-in.
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DayDetailModal } from '@/components/day-detail-modal';
import { HeatmapGrid } from '@/components/heatmap-grid';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  deleteCheckIn,
  loadCheckIns,
  saveCheckIn,
} from '@/storage/check-ins';
import type { CheckInStore, MoodLevel } from '@/types/check-in';
import { getCurrentYear } from '@/utils/dates';

export default function HeatmapScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  const [year, setYear] = useState(getCurrentYear());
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

  // Count check-ins for the displayed year
  const yearCheckInCount = Object.keys(checkIns).filter(
    (dateKey) => dateKey.startsWith(String(year))
  ).length;

  return (
    <ThemedView
      style={[
        styles.container,
        { paddingTop: insets.top + 16 },
      ]}>
      {/* Year selector */}
      <View style={styles.yearSelector}>
        <Pressable onPress={handlePrevYear} style={styles.yearButton}>
          <ThemedText style={styles.yearButtonText}>←</ThemedText>
        </Pressable>
        <View style={styles.yearInfo}>
          <ThemedText type="title">{year}</ThemedText>
          <ThemedText style={styles.yearSubtext}>
            {yearCheckInCount}/365 check-in{yearCheckInCount !== 1 ? 's' : ''}
          </ThemedText>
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

      {/* Heatmap grid */}
      <View style={styles.gridContainer}>
        <HeatmapGrid
          year={year}
          checkIns={checkIns}
          isDark={isDark}
          onDayPress={handleDayPress}
        />
      </View>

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
  yearSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 24,
  },
  yearButton: {
    padding: 12,
  },
  yearButtonText: {
    fontSize: 24,
    fontWeight: '600',
  },
  yearInfo: {
    alignItems: 'center',
    minWidth: 120,
  },
  yearSubtext: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 2,
  },
  disabled: {
    opacity: 0.3,
  },
  gridContainer: {
    flex: 1,
    justifyContent: 'center',
    marginBottom: 24,
  },
});
