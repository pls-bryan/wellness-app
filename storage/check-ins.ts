/**
 * Storage layer for check-in data.
 *
 * Uses AsyncStorage for offline-first persistence.
 * All operations are async and fail gracefully.
 */

import type { CheckIn, CheckInStore, MoodLevel } from '@/types/check-in';
import { getTodayKey } from '@/utils/dates';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'wellness_checkins';

/**
 * Load all check-ins from storage.
 * Returns an empty object if nothing is stored or on error.
 */
export async function loadCheckIns(): Promise<CheckInStore> {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (!json) return {};
    return JSON.parse(json) as CheckInStore;
  } catch (error) {
    console.error('Failed to load check-ins:', error);
    return {};
  }
}

/**
 * Save a check-in for a specific date.
 * If a check-in already exists for that date, it updates it (preserving createdAt).
 */
export async function saveCheckIn(
  date: string,
  level: MoodLevel,
  note?: string
): Promise<CheckIn | null> {
  try {
    const store = await loadCheckIns();
    const now = Date.now();

    const existing = store[date];
    const checkIn: CheckIn = {
      date,
      level,
      note: note?.slice(0, 30), // Enforce 30 char limit
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    store[date] = checkIn;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store));

    return checkIn;
  } catch (error) {
    console.error('Failed to save check-in:', error);
    return null;
  }
}

/**
 * Get a check-in for a specific date.
 * Returns undefined if no check-in exists for that date.
 */
export async function getCheckIn(date: string): Promise<CheckIn | undefined> {
  const store = await loadCheckIns();
  return store[date];
}

/**
 * Get today's check-in.
 */
export async function getTodayCheckIn(): Promise<CheckIn | undefined> {
  return getCheckIn(getTodayKey());
}

/**
 * Delete a check-in for a specific date.
 */
export async function deleteCheckIn(date: string): Promise<boolean> {
  try {
    const store = await loadCheckIns();
    if (!store[date]) return true; // Already doesn't exist

    delete store[date];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch (error) {
    console.error('Failed to delete check-in:', error);
    return false;
  }
}

/**
 * Delete all check-ins (for Settings > Delete Data).
 */
export async function deleteAllCheckIns(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Failed to delete all check-ins:', error);
    return false;
  }
}

/**
 * Export all check-ins as a JSON string (for backup).
 */
export async function exportCheckIns(): Promise<string> {
  const store = await loadCheckIns();
  return JSON.stringify(store, null, 2);
}

/**
 * Import check-ins from a JSON string.
 * Merges with existing data (imported data takes precedence for same dates).
 */
export async function importCheckIns(json: string): Promise<boolean> {
  try {
    const imported = JSON.parse(json) as CheckInStore;
    const existing = await loadCheckIns();

    // Merge: imported data overwrites existing for same dates
    const merged = { ...existing, ...imported };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return true;
  } catch (error) {
    console.error('Failed to import check-ins:', error);
    return false;
  }
}

