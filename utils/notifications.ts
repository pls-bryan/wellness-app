/**
 * Notification utilities for the wellness app.
 * 
 * Handles permission requests and local notifications.
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getDayOfYear, getDaysInYear, getCurrentYear } from '@/utils/dates';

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
 * @param hour Hour of day (0-23), defaults to 9 (9am)
 * @param minute Minute (0-59), defaults to 0
 */
export async function scheduleDailyReminder(
  hour: number = 9,
  minute: number = 0
): Promise<string | null> {
  try {
    const hasPermission = await areNotificationsEnabled();
    if (!hasPermission) return null;

    // Cancel only daily reminders (identified by their trigger type)
    await cancelDailyReminder();

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Come check in',
        body: 'How are you feeling today?',
        sound: true,
        data: { type: 'daily_reminder' },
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
 * Cancel scheduled daily reminders by checking all notifications
 * and canceling those with daily trigger type.
 */
export async function cancelDailyReminder(): Promise<void> {
  try {
    // Get all scheduled notifications
    const allNotifications = await Notifications.getAllScheduledNotificationsAsync();
    
    // Cancel only daily reminders
    for (const notification of allNotifications) {
      const trigger = notification.trigger as any;
      if (trigger?.type === Notifications.SchedulableTriggerInputTypes.DAILY) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    }
  } catch (error) {
    console.error('Failed to cancel daily reminder:', error);
  }
}

/**
 * Schedule year progress notifications (~12 days apart).
 * Schedules notifications for the rest of the current year.
 */
export async function scheduleYearProgressNotifications(): Promise<void> {
  try {
    const hasPermission = await areNotificationsEnabled();
    if (!hasPermission) return;

    const today = new Date();
    const currentYear = getCurrentYear();
    const todayDayOfYear = getDayOfYear(today);
    const totalDays = getDaysInYear(currentYear);
    
    // Calculate next notification dates (every ~12 days)
    const INTERVAL_DAYS = 12;
    
    // Find the next milestone date (round up to next 12-day interval)
    const daysFromYearStart = todayDayOfYear;
    const nextMilestoneOffset = Math.ceil(daysFromYearStart / INTERVAL_DAYS) * INTERVAL_DAYS;
    
    // Schedule notifications for the rest of the year
    const scheduledDates: Date[] = [];
    for (let dayOffset = nextMilestoneOffset; dayOffset <= totalDays; dayOffset += INTERVAL_DAYS) {
      const notificationDate = new Date(currentYear, 0, dayOffset);
      // Only schedule future dates
      if (notificationDate > today) {
        scheduledDates.push(notificationDate);
      }
    }
    
    // Schedule each notification
    for (const date of scheduledDates) {
      const dayOfYear = getDayOfYear(date);
      const percentage = Math.round((dayOfYear / totalDays) * 100);
      
      // Set time to 10am for year progress notifications
      date.setHours(10, 0, 0, 0);
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Year Progress',
          body: `You're already ${percentage}% through the year!`,
          sound: true,
          data: { type: 'year_progress' },
        },
        trigger: date,
      });
    }
  } catch (error) {
    console.error('Failed to schedule year progress notifications:', error);
  }
}

/**
 * Cancel all year progress notifications.
 */
async function cancelYearProgressNotifications(): Promise<void> {
  try {
    const allNotifications = await Notifications.getAllScheduledNotificationsAsync();
    
    for (const notification of allNotifications) {
      const data = notification.content.data as any;
      if (data?.type === 'year_progress') {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    }
  } catch (error) {
    console.error('Failed to cancel year progress notifications:', error);
  }
}

/**
 * Cancel all scheduled notifications (both daily and year progress).
 */
export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to cancel all notifications:', error);
  }
}

/**
 * Enable notifications: request permissions and schedule all notifications.
 */
export async function enableNotifications(): Promise<boolean> {
  try {
    const granted = await requestNotificationPermissions();
    if (granted) {
      await initializeNotificationSchedules();
    }
    return granted;
  } catch (error) {
    console.error('Failed to enable notifications:', error);
    return false;
  }
}

/**
 * Disable notifications: cancel all scheduled notifications.
 * Note: This doesn't revoke system permissions, just cancels scheduled notifications.
 */
export async function disableNotifications(): Promise<void> {
  try {
    await cancelAllNotifications();
  } catch (error) {
    console.error('Failed to disable notifications:', error);
  }
}

/**
 * Initialize all notification schedules.
 * Call this after onboarding or when app starts.
 */
export async function initializeNotificationSchedules(): Promise<void> {
  try {
    const hasPermission = await areNotificationsEnabled();
    if (!hasPermission) return;

    // Cancel existing year progress notifications to avoid duplicates
    await cancelYearProgressNotifications();

    // Schedule daily check-in reminder (default: 9am)
    await scheduleDailyReminder(9, 0);
    
    // Schedule year progress notifications
    await scheduleYearProgressNotifications();
  } catch (error) {
    console.error('Failed to initialize notification schedules:', error);
  }
}

