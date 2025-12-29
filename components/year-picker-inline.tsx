/**
 * YearPickerInline: Expandable inline year selector.
 *
 * Shows year in a light box. When tapped, expands to show
 * a scroll wheel. Tap again to confirm selection.
 */

import { useRef, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { getCurrentYear } from '@/utils/dates';

type YearPickerInlineProps = {
  selectedYear: number;
  isDark: boolean;
  onSelect: (year: number) => void;
};

const YEAR_ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 5;
const START_YEAR = 2020;

export function YearPickerInline({
  selectedYear,
  isDark,
  onSelect,
}: YearPickerInlineProps) {
  const scrollRef = useRef<ScrollView>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [tempYear, setTempYear] = useState(selectedYear);
  const themeColors = Colors[isDark ? 'dark' : 'light'];
  const currentYear = getCurrentYear();

  // Animation for expansion
  const expandedHeight = useSharedValue(YEAR_ITEM_HEIGHT);

  const years = Array.from(
    { length: currentYear - START_YEAR + 1 },
    (_, i) => START_YEAR + i
  );

  // Animate height when expanding/collapsing
  useEffect(() => {
    expandedHeight.value = withTiming(
      isExpanded ? YEAR_ITEM_HEIGHT * VISIBLE_ITEMS : YEAR_ITEM_HEIGHT,
      { duration: 200 }
    );
  }, [isExpanded, expandedHeight]);

  // Scroll to selected year when expanding
  useEffect(() => {
    if (isExpanded && scrollRef.current) {
      const index = years.indexOf(tempYear);
      if (index >= 0) {
        setTimeout(() => {
          scrollRef.current?.scrollTo({
            y: index * YEAR_ITEM_HEIGHT - YEAR_ITEM_HEIGHT * 2, // Center it
            animated: true,
          });
        }, 50);
      }
    }
  }, [isExpanded, tempYear, years]);

  // Reset temp year when selection changes externally
  useEffect(() => {
    setTempYear(selectedYear);
  }, [selectedYear]);

  const handleContainerPress = () => {
    if (!isExpanded) {
      // Expand
      Haptics.selectionAsync();
      setIsExpanded(true);
    }
  };

  const handleYearPress = (year: number) => {
    // Select, confirm, and close immediately
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTempYear(year);
    setIsExpanded(false);
    // Small delay to let animation start before updating parent
    setTimeout(() => {
      onSelect(year);
    }, 50);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    height: expandedHeight.value,
  }));

  return (
    <Pressable onPress={handleContainerPress}>
      <Animated.View
        style={[
          styles.container,
          { backgroundColor: themeColors.card },
          animatedStyle,
        ]}>
        {isExpanded ? (
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>
            {years.map((year) => (
              <Pressable
                key={year}
                onPress={() => handleYearPress(year)}
                style={[
                  styles.yearItem,
                  tempYear === year && styles.yearItemSelected,
                ]}>
                <ThemedText
                  style={[
                    styles.yearText,
                    tempYear === year && styles.yearTextSelected,
                  ]}>
                  {year}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.collapsedContent}>
            <ThemedText style={styles.yearText}>{selectedYear}</ThemedText>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    minWidth: 80,
  },
  collapsedContent: {
    height: YEAR_ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingVertical: 0,
  },
  yearItem: {
    height: YEAR_ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  yearItemSelected: {
    backgroundColor: 'rgba(10, 126, 164, 0.15)',
  },
  yearText: {
    fontSize: 18,
    fontWeight: '500',
  },
  yearTextSelected: {
    fontWeight: '700',
    color: '#0a7ea4',
  },
});
