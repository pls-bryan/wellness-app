/**
 * Custom useColorScheme hook that respects user's theme preference.
 * 
 * When ThemeProvider is available, returns the context-aware color scheme.
 * Falls back to system preference if context is not available (shouldn't happen in normal use).
 */

import { useAppColorScheme } from '@/contexts/theme-context';

export function useColorScheme() {
  return useAppColorScheme();
}
