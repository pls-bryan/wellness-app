import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import 'react-native-reanimated';

import { Onboarding } from '@/components/onboarding';
import { ThemeProvider, useAppColorScheme } from '@/contexts/theme-context';
import { hasCompletedOnboarding, setOnboardingComplete } from '@/storage/onboarding';
import { initializeNotificationSchedules, requestNotificationPermissions } from '@/utils/notifications';

export const unstable_settings = {
  anchor: '(tabs)',
};

/**
 * Inner layout that has access to theme context
 */
function RootLayoutInner() {
  const colorScheme = useAppColorScheme();
  const isDark = colorScheme === 'dark';
  
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Check onboarding status on mount
  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    const completed = await hasCompletedOnboarding();
    setShowOnboarding(!completed);
    setIsLoading(false);
  };

  const handleOnboardingComplete = async () => {
    // Mark onboarding as complete
    await setOnboardingComplete();
    
    // Request notification permissions and initialize schedules
    const hasPermission = await requestNotificationPermissions();
    if (hasPermission) {
      await initializeNotificationSchedules();
    }
    
    // Hide onboarding and show main app
    setShowOnboarding(false);
  };

  // Initialize notification schedules if onboarding already completed
  useEffect(() => {
    if (!showOnboarding) {
      initializeNotificationSchedules();
    }
  }, [showOnboarding]);

  // Show nothing while loading
  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: isDark ? '#151718' : '#fff' }} />
    );
  }

  return (
    <NavigationThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <View style={{ flex: 1 }}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        
        {/* Onboarding popup overlay - shows main app behind it */}
        {showOnboarding && (
          <Onboarding onComplete={handleOnboardingComplete} isDark={isDark} />
        )}
      </View>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </NavigationThemeProvider>
  );
}

/**
 * Root layout wrapped with ThemeProvider for app-wide theme management
 */
export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutInner />
    </ThemeProvider>
  );
}
