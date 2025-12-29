/**
 * Notification utilities for the wellness app.
 * 
 * Handles permission requests and local notifications.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Request notification permissions from the user.
 * Returns true if granted, false otherwise.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    
    if (existingStatus === 'granted') {
      return true;
    }

    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Failed to request notification permissions:', error);
    return false;
  }
}

/**
 * Check if notifications are enabled.
 */
export async function areNotificationsEnabled(): Promise<boolean> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Failed to check notification permissions:', error);
    return false;
  }
}

/**
 * Send a local notification immediately.
 */
export async function sendLocalNotification(
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<string | null> {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
      },
      trigger: null, // null = immediate
    });
    return id;
  } catch (error) {
    console.error('Failed to send local notification:', error);
    return null;
  }
}

/**
 * Send the first mood logged celebration notification.
 */
export async function sendFirstMoodNotification(): Promise<void> {
  const hasPermission = await areNotificationsEnabled();
  if (!hasPermission) return;

  await sendLocalNotification(
    '🎉 First check-in complete!',
    "You're on your way to building a healthy habit. Keep it up!"
  );
}

/**
 * Schedule a daily reminder notification.
 * @param hour Hour of day (0-23)
 * @param minute Minute (0-59)
 */
export async function scheduleDailyReminder(
  hour: number,
  minute: number
): Promise<string | null> {
  try {
    const hasPermission = await areNotificationsEnabled();
    if (!hasPermission) return null;

    // Cancel any existing daily reminders first
    await cancelDailyReminder();

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time to check in',
        body: 'How are you feeling today?',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    return id;
  } catch (error) {
    console.error('Failed to schedule daily reminder:', error);
    return null;
  }
}

/**
 * Cancel any scheduled daily reminders.
 */
export async function cancelDailyReminder(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to cancel daily reminder:', error);
  }
}

