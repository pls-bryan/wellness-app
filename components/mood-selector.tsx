/**
 * MoodSelector: Traffic light style mood selector.
 *
 * Vertical stack of three large circular buttons (red/yellow/green)
 * designed to look like a stoplight. One tap to check in.
 * 
 * Responsive: accepts circleSize prop to scale based on viewport.
 * Theme-aware: adapts bezel colors to light/dark mode.
 */

import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useMoodColors } from '@/contexts/theme-context';
import type { MoodLevel } from '@/types/check-in';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type MoodButtonProps = {
  level: MoodLevel;
  isSelected: boolean;
  onPress: (level: MoodLevel) => void;
  size: number;
  isDark: boolean;
};

function MoodButton({ level, onPress, size, isDark }: MoodButtonProps) {
  const scale = useSharedValue(1);
  const moodColors = useMoodColors();

  const color =
    level === -1
      ? moodColors.low
      : level === 0
        ? moodColors.neutral
        : moodColors.high;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress(level);
  };

  const borderWidth = Math.max(2, size * 0.017);
  const padding = Math.max(3, size * 0.022);
  const innerRadius = (size - borderWidth * 2 - padding * 2) / 2;
  const highlightInset = Math.max(6, size * 0.044);

  // Theme-aware colors for bezel
  const bezelBackground = isDark ? '#1a1a1a' : '#e8e8e8';
  const bezelBorder = isDark ? darken(color, 0.3) : darken(color, 0.15);

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[animatedStyle]}>
      {/* Outer ring / bezel */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: borderWidth,
          borderColor: bezelBorder,
          padding: padding,
          backgroundColor: bezelBackground,
        }}>
        {/* Main colored circle with inner glow effect */}
        <View
          style={{
            flex: 1,
            borderRadius: innerRadius,
            backgroundColor: color,
            overflow: 'hidden',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: size * 0.022 },
            shadowOpacity: isDark ? 0.4 : 0.2,
            shadowRadius: size * 0.044,
            elevation: 8,
          }}>
          {/* Inner highlight for 3D bulb effect */}
          <View
            style={{
              position: 'absolute',
              top: highlightInset,
              left: highlightInset,
              right: highlightInset,
              height: '45%',
              borderRadius: size / 2,
              backgroundColor: lighten(color, 0.15),
              opacity: 0.4,
            }}
          />
        </View>
      </View>
    </AnimatedPressable>
  );
}

// Simple color manipulation helpers
function darken(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (num >> 16) - Math.round(255 * amount));
  const g = Math.max(0, ((num >> 8) & 0x00ff) - Math.round(255 * amount));
  const b = Math.max(0, (num & 0x0000ff) - Math.round(255 * amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function lighten(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + Math.round(255 * amount));
  const g = Math.min(255, ((num >> 8) & 0x00ff) + Math.round(255 * amount));
  const b = Math.min(255, (num & 0x0000ff) + Math.round(255 * amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

type MoodSelectorProps = {
  /** Currently selected mood level (undefined = no selection) */
  selectedLevel?: MoodLevel;
  /** Called when user selects a mood */
  onSelect: (level: MoodLevel) => void;
  /** Size of each circle (responsive) */
  circleSize?: number;
  /** Gap between circles (negative for overlap) */
  gap?: number;
  /** Whether dark mode is active */
  isDark?: boolean;
};

export function MoodSelector({
  selectedLevel,
  onSelect,
  circleSize = 180,
  gap = -10,
  isDark = false,
}: MoodSelectorProps) {
  // Order: Low (red) at top, Neutral (yellow) middle, High (green) bottom
  const levels: MoodLevel[] = [-1, 0, 1];

  return (
    <View style={{ alignItems: 'center', gap }}>
      {levels.map((level) => (
        <MoodButton
          key={level}
          level={level}
          isSelected={selectedLevel === level}
          onPress={onSelect}
          size={circleSize}
          isDark={isDark}
        />
      ))}
    </View>
  );
}
