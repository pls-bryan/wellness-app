/**
 * Theme context for managing user's color scheme preference.
 * 
 * Supports three modes:
 * - 'light': Always light theme
 * - 'dark': Always dark theme
 * - 'auto': Follow system preference (default)
 * 
 * Preference is persisted to AsyncStorage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';

import { getMoodColor, getMoodColors, type ColorPalette, type MoodColorSet } from '@/constants/theme';

export type ThemePreference = 'light' | 'dark' | 'auto';
export type ColorScheme = 'light' | 'dark';

interface ThemeContextValue {
  /** User's theme preference */
  preference: ThemePreference;
  /** Set the theme preference */
  setPreference: (pref: ThemePreference) => void;
  /** The effective color scheme (resolved from preference + system) */
  colorScheme: ColorScheme;
  /** Whether we're still loading the preference from storage */
  isLoading: boolean;
  /** User's color palette preference */
  colorPalette: ColorPalette;
  /** Set the color palette preference */
  setColorPalette: (palette: ColorPalette) => void;
}

const STORAGE_KEY = 'wellness_theme_preference';
const PALETTE_STORAGE_KEY = 'wellness_color_palette';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useSystemColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('auto');
  const [colorPalette, setColorPaletteState] = useState<ColorPalette>('default');
  const [isLoading, setIsLoading] = useState(true);

  // Load preferences from storage on mount
  useEffect(() => {
    loadPreferences();
  }, []);

  async function loadPreferences() {
    try {
      // Load theme preference
      const storedTheme = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedTheme && ['light', 'dark', 'auto'].includes(storedTheme)) {
        setPreferenceState(storedTheme as ThemePreference);
      }
      
      // Load palette preference
      const storedPalette = await AsyncStorage.getItem(PALETTE_STORAGE_KEY);
      if (storedPalette && ['default', 'pastel', 'earth', 'jewels'].includes(storedPalette)) {
        setColorPaletteState(storedPalette as ColorPalette);
      }
    } catch (error) {
      console.error('Failed to load theme preferences:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function setPreference(pref: ThemePreference) {
    setPreferenceState(pref);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, pref);
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  }

  async function setColorPalette(palette: ColorPalette) {
    setColorPaletteState(palette);
    try {
      await AsyncStorage.setItem(PALETTE_STORAGE_KEY, palette);
    } catch (error) {
      console.error('Failed to save color palette preference:', error);
    }
  }

  // Resolve the effective color scheme
  const colorScheme: ColorScheme =
    preference === 'auto'
      ? (systemColorScheme ?? 'light')
      : preference;

  return (
    <ThemeContext.Provider value={{ 
      preference, 
      setPreference, 
      colorScheme, 
      isLoading,
      colorPalette,
      setColorPalette,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook to access theme context.
 * Must be used within a ThemeProvider.
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/**
 * Hook that returns the effective color scheme.
 * Drop-in replacement for the built-in useColorScheme when you need context-aware theming.
 */
export function useAppColorScheme(): ColorScheme {
  const { colorScheme } = useTheme();
  return colorScheme;
}

/**
 * Hook that returns the current mood color palette.
 */
export function useMoodColors(): MoodColorSet {
  const { colorPalette } = useTheme();
  return getMoodColors(colorPalette);
}

/**
 * Hook that returns a function to get mood colors for a specific level.
 * Uses the current palette preference from context.
 */
export function useMoodColor() {
  const { colorPalette, colorScheme } = useTheme();
  const isDark = colorScheme === 'dark';
  
  return (level: -1 | 0 | 1 | undefined): string => {
    return getMoodColor(level, isDark, colorPalette);
  };
}

