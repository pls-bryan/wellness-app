/**
 * Home Screen: Daily check-in flow.
 *
 * Traffic light style UI - tap a color to check in.
 * Simple, fast, no friction.
 * 
 * Responsive design scales based on viewport width.
 */

import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MoodSelector } from '@/components/mood-selector';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MoodColors } from '@/constants/theme';
import { useMoodColors } from '@/contexts/theme-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getTodayCheckIn, loadCheckIns, saveCheckIn } from '@/storage/check-ins';
import { hasLoggedFirstMood, setFirstMoodLogged } from '@/storage/onboarding';
import type { CheckIn, CheckInStore, MoodLevel } from '@/types/check-in';
import { formatDateKey, getTodayKey, parseDateKey } from '@/utils/dates';
import { sendFirstMoodNotification } from '@/utils/notifications';

// Base width for iPhone Pro Max (~430pt)
const BASE_WIDTH = 430;

export default function HomeScreen() {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const moodColors = useMoodColors();

  const [todayCheckIn, setTodayCheckIn] = useState<CheckIn | undefined>();
  const [recentDays, setRecentDays] = useState<CheckInStore>({});
  const [washColor, setWashColor] = useState<string>(moodColors.neutral);

  const todayKey = getTodayKey();
  const todayDisplay = formatDateForHeader(todayKey);

  // Calculate responsive sizes based on viewport
  const scale = screenWidth / BASE_WIDTH;
  const tabBarHeight = 50; // Approximate tab bar height
  const contentHeight = screenHeight - insets.bottom - tabBarHeight; // Full height minus bottom toolbar
  const availableHeight = screenHeight - insets.top - insets.bottom - 100; // Account for header and tab bar
  
  // Circle size: ~48% of width (15% larger than before), capped by available height
  const maxCircleFromWidth = screenWidth * 0.483;
  const maxCircleFromHeight = (availableHeight + 20) / 3; // +20 for the gaps
  const circleSize = Math.min(maxCircleFromWidth, maxCircleFromHeight);
  const circleGap = circleSize * 0.13; // Gap between buttons (adjusted to keep same absolute distance)
  
  // Other responsive values
  const fontSize = Math.round(28 * scale);
  const padding = Math.round(20 * scale);
  const miniDayWidth = Math.round(24 * scale);
  const miniDayHeight = Math.round(36 * scale);
  const miniDayGap = Math.round(8 * scale);
  const miniDayRadius = Math.round(8 * scale);

  // Animation values for color wash effect (top-to-bottom sweep over full content)
  const washTranslateY = useSharedValue(-contentHeight);

  // Animated style for the color wash overlay (top-to-bottom sweep)
  const washAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: washTranslateY.value }],
  }));

  // Load today's check-in and recent days when screen focuses
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const checkIn = await getTodayCheckIn();
    setTodayCheckIn(checkIn);

    // Load recent days for mini tracker
    const allCheckIns = await loadCheckIns();
    setRecentDays(allCheckIns);
  };

  const triggerColorWash = (level: MoodLevel) => {
    // Set the wash color based on mood
    const color = level === -1 ? moodColors.low : level === 0 ? moodColors.neutral : moodColors.high;
    setWashColor(color);

    // Reset to top, then sweep down through full content and off the bottom
    washTranslateY.value = -contentHeight;
    washTranslateY.value = withSequence(
      withTiming(0, { duration: 300, easing: Easing.out(Easing.quad) }),
      withTiming(contentHeight, { duration: 300, easing: Easing.in(Easing.quad) })
    );
  };

  const handleMoodSelect = async (level: MoodLevel) => {
    // Trigger the color wash animation
    triggerColorWash(level);

    const checkIn = await saveCheckIn(todayKey, level);
    if (checkIn) {
      setTodayCheckIn(checkIn);
      setRecentDays((prev) => ({ ...prev, [todayKey]: checkIn }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Check if this is the first mood log and send celebration notification
      const isFirstMood = !(await hasLoggedFirstMood());
      if (isFirstMood) {
        await setFirstMoodLogged();
        // Small delay so the user sees the UI update first
        setTimeout(() => {
          sendFirstMoodNotification();
        }, 1500);
      }
    }
  };

  // Get current week days for mini tracker (Sunday to Saturday)
  const weekDays = getCurrentWeekDays(todayKey);

  return (
    <ThemedView
      style={[
        styles.container,
        {
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: padding,
        },
      ]}>
      {/* Color wash overlay - full content height with gradient fades */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.colorWash,
          washAnimatedStyle,
          {
            height: contentHeight,
            width: screenWidth,
            left: -padding, // Extend to screen edges
          },
        ]}>
        {/* Top fade gradient (transparent to color) */}
        <LinearGradient
          colors={['transparent', washColor]}
          style={styles.gradientFade}
        />
        {/* Solid middle section */}
        <View style={[styles.solidMiddle, { backgroundColor: washColor }]} />
        {/* Bottom fade gradient (color to transparent) */}
        <LinearGradient
          colors={[washColor, 'transparent']}
          style={styles.gradientFade}
        />
      </Animated.View>

      {/* Date header - top right corner */}
      <View style={[styles.dateContainer, { top: insets.top + 16, right: padding }]}>
        <ThemedText
          lightColor={MoodColors.empty}
          darkColor={MoodColors.emptyDark}
          style={[styles.dateMonth, { fontSize: fontSize * 1.1, lineHeight: fontSize * 1.3 }]}>
          {todayDisplay.month}
        </ThemedText>
        <ThemedText
          lightColor={MoodColors.empty}
          darkColor={MoodColors.emptyDark}
          style={[styles.dateDay, { fontSize: fontSize * 1.2, lineHeight: fontSize * 1.5 }]}>
          {todayDisplay.day}
        </ThemedText>
      </View>

      {/* Main content area with traffic light and week tracker */}
      <View style={[styles.content, { paddingTop: availableHeight * 0.1 }]}>
        {/* Traffic light mood selector */}
        <MoodSelector
          selectedLevel={todayCheckIn?.level}
          onSelect={handleMoodSelect}
          circleSize={circleSize}
          gap={circleGap}
          isDark={isDark}
        />

        {/* Mini week tracker on the right */}
        <View style={[styles.weekTracker, { gap: miniDayGap }]}>
          {weekDays.map((dateKey) => {
            const checkIn = recentDays[dateKey];
            const isFuture = dateKey > todayKey;
            const color = getMiniDayColor(checkIn?.level, isDark, isFuture, moodColors);
            return (
              <View
                key={dateKey}
                style={{
                  width: miniDayWidth,
                  height: miniDayHeight,
                  borderRadius: miniDayRadius,
                  backgroundColor: color,
                }}
              />
            );
          })}
        </View>
      </View>
    </ThemedView>
  );
}

/**
 * Format date for the header: returns { month: "Jan", day: "1" }
 */
function formatDateForHeader(dateKey: string): { month: string; day: string } {
  const date = parseDateKey(dateKey);
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const day = date.getDate().toString();
  return { month, day };
}

/**
 * Get the current week (Sunday to Saturday), resets every Sunday
 */
function getCurrentWeekDays(todayKey: string): string[] {
  const days: string[] = [];
  const today = parseDateKey(todayKey);
  const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.

  // Find Sunday of current week
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - dayOfWeek);

  // Generate all 7 days of the week (Sunday to Saturday)
  for (let i = 0; i < 7; i++) {
    const date = new Date(sunday);
    date.setDate(sunday.getDate() + i);
    days.push(formatDateKey(date));
  }

  return days;
}

/**
 * Get color for mini day indicator
 * - Future days: gray (hasn't happened yet)
 * - Past/today untracked: white (missed day)
 * - Tracked: mood color
 * 
 * Note: This function is used within HomeScreen, so it has access to moodColors via closure.
 * We pass moodColors as a parameter to make it explicit.
 */
function getMiniDayColor(
  level: MoodLevel | undefined, 
  isDark: boolean, 
  isFuture: boolean,
  moodColors: { low: string; neutral: string; high: string }
): string {
  if (isFuture) {
    // Future days are gray (hasn't happened yet)
    return isDark ? MoodColors.emptyDark : MoodColors.empty;
  }
  if (level === undefined) {
    // Past/today untracked - white (missed day)
    return isDark ? '#ffffff' : '#1a1a1a';
  }
  switch (level) {
    case -1:
      return moodColors.low;
    case 0:
      return moodColors.neutral;
    case 1:
      return moodColors.high;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  colorWash: {
    position: 'absolute',
    top: 0,
    zIndex: 10,
    flexDirection: 'column',
  },
  gradientFade: {
    height: 90,
    width: '100%',
  },
  solidMiddle: {
    flex: 1,
    width: '100%',
  },
  dateContainer: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 5,
  },
  dateMonth: {
    fontWeight: '700',
  },
  dateDay: {
    fontWeight: '700',
    marginTop: -2,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekTracker: {
    position: 'absolute',
    right: 0,
    alignItems: 'center',
  },
});
