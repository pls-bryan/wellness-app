/**
 * Theme colors for the wellness app.
 *
 * Includes standard UI colors plus heatmap colors for mood visualization.
 * Heatmap uses classic stoplight colors: red (low), yellow (neutral), green (high).
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    // Card/surface colors
    card: '#f5f5f5',
    cardBorder: '#e0e0e0',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    // Card/surface colors
    card: '#1e2022',
    cardBorder: '#2a2d30',
  },
};

/**
 * Heatmap colors for mood levels.
 * Uses accessible stoplight colors that work in both light and dark modes.
 * "No data" is a neutral gray that doesn't imply good or bad.
 */
export const MoodColors = {
  /** Low mood (-1): Soft red */
  low: '#e57373',
  /** Neutral mood (0): Soft yellow/amber */
  neutral: '#ffd54f',
  /** High mood (1): Soft green */
  high: '#81c784',
  /** No data: Neutral gray */
  empty: '#d0d0d0',
  emptyDark: '#3a3a3a',
} as const;

/**
 * Get the color for a mood level.
 * Returns the empty color if level is undefined (no check-in).
 */
export function getMoodColor(level: -1 | 0 | 1 | undefined, isDark = false): string {
  if (level === undefined) {
    return isDark ? MoodColors.emptyDark : MoodColors.empty;
  }
  switch (level) {
    case -1:
      return MoodColors.low;
    case 0:
      return MoodColors.neutral;
    case 1:
      return MoodColors.high;
  }
}

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
