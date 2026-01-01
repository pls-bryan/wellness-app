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
 * Color palette for mood levels.
 * Each palette defines colors for Low/Neutral/High states.
 */
export type ColorPalette = 'default' | 'pastel' | 'earth' | 'jewels';

export type MoodColorSet = {
  /** Low mood (-1) */
  low: string;
  /** Neutral mood (0) */
  neutral: string;
  /** High mood (1) */
  high: string;
};

/**
 * Available color palettes for mood visualization.
 */
export const PALETTES: Record<ColorPalette, MoodColorSet> = {
  default: {
    low: '#e57373',
    neutral: '#ffd54f',
    high: '#81c784',
  },
  pastel: {
    low: '#F7A8A8',
    neutral: '#FFF2A0',
    high: '#B8EEC2',
  },
  earth: {
    low: '#C46A54',
    neutral: '#D7B36A',
    high: '#8A9D5F',
  },
  jewels: {
    low: '#B03052',
    neutral: '#E1B343',
    high: '#2E8B57',
  },
};

/**
 * Heatmap colors for mood levels.
 * Uses accessible stoplight colors that work in both light and dark modes.
 * "No data" is a neutral gray that doesn't imply good or bad.
 * 
 * @deprecated Use getMoodColors() instead to support dynamic palettes.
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
 * Get the mood colors for a given palette.
 */
export function getMoodColors(palette: ColorPalette = 'default'): MoodColorSet {
  return PALETTES[palette];
}

/**
 * Get the color for a mood level.
 * Returns the empty color if level is undefined (no check-in).
 * 
 * @param level The mood level (-1, 0, 1) or undefined
 * @param isDark Whether dark mode is active
 * @param palette The color palette to use (defaults to 'default')
 */
export function getMoodColor(
  level: -1 | 0 | 1 | undefined, 
  isDark = false,
  palette: ColorPalette = 'default'
): string {
  if (level === undefined) {
    return isDark ? MoodColors.emptyDark : MoodColors.empty;
  }
  const colors = getMoodColors(palette);
  switch (level) {
    case -1:
      return colors.low;
    case 0:
      return colors.neutral;
    case 1:
      return colors.high;
  }
}

/**
 * Get the color for a mood level with palette support.
 * This is a helper that requires the palette to be passed.
 * For components, use the useMoodColor hook from contexts/theme-context instead.
 */
export function getMoodColorWithPalette(
  level: -1 | 0 | 1 | undefined,
  palette: ColorPalette,
  isDark = false
): string {
  return getMoodColor(level, isDark, palette);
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
