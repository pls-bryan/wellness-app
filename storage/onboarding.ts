/**
 * Storage layer for onboarding state.
 * 
 * Tracks whether user has completed onboarding and logged their first mood.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_COMPLETE_KEY = 'wellness_onboarding_complete';
const FIRST_MOOD_LOGGED_KEY = 'wellness_first_mood_logged';

/**
 * Check if user has completed onboarding.
 */
export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
    return value === 'true';
  } catch (error) {
    console.error('Failed to check onboarding status:', error);
    return false;
  }
}

/**
 * Mark onboarding as complete.
 */
export async function setOnboardingComplete(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
  } catch (error) {
    console.error('Failed to set onboarding complete:', error);
  }
}

/**
 * Check if user has logged their first mood.
 */
export async function hasLoggedFirstMood(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(FIRST_MOOD_LOGGED_KEY);
    return value === 'true';
  } catch (error) {
    console.error('Failed to check first mood status:', error);
    return false;
  }
}

/**
 * Mark first mood as logged.
 */
export async function setFirstMoodLogged(): Promise<void> {
  try {
    await AsyncStorage.setItem(FIRST_MOOD_LOGGED_KEY, 'true');
  } catch (error) {
    console.error('Failed to set first mood logged:', error);
  }
}

/**
 * Reset onboarding state (for testing/settings).
 */
export async function resetOnboarding(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([ONBOARDING_COMPLETE_KEY, FIRST_MOOD_LOGGED_KEY]);
  } catch (error) {
    console.error('Failed to reset onboarding:', error);
  }
}

