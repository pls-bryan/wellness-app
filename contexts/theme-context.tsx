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
}

const STORAGE_KEY = 'wellness_theme_preference';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useSystemColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('auto');
  const [isLoading, setIsLoading] = useState(true);

  // Load preference from storage on mount
  useEffect(() => {
    loadPreference();
  }, []);

  async function loadPreference() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored && ['light', 'dark', 'auto'].includes(stored)) {
        setPreferenceState(stored as ThemePreference);
      }
    } catch (error) {
      console.error('Failed to load theme preference:', error);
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

  // Resolve the effective color scheme
  const colorScheme: ColorScheme =
    preference === 'auto'
      ? (systemColorScheme ?? 'light')
      : preference;

  return (
    <ThemeContext.Provider value={{ preference, setPreference, colorScheme, isLoading }}>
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

