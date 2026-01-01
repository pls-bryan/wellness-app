/**
 * Date utilities for the wellness app.
 *
 * All dates are handled in the user's local timezone.
 * We use YYYY-MM-DD strings as "date keys" throughout the app.
 */

/**
 * Get today's date as a YYYY-MM-DD string in local timezone.
 */
export function getTodayKey(): string {
  return formatDateKey(new Date());
}

/**
 * Format a Date object to YYYY-MM-DD string in local timezone.
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse a YYYY-MM-DD string to a Date object (at midnight local time).
 */
export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Get all date keys for a given year (for heatmap rendering).
 * Returns an array of YYYY-MM-DD strings from Jan 1 to Dec 31.
 */
export function getYearDateKeys(year: number): string[] {
  const keys: string[] = [];
  const date = new Date(year, 0, 1); // Jan 1

  while (date.getFullYear() === year) {
    keys.push(formatDateKey(date));
    date.setDate(date.getDate() + 1);
  }

  return keys;
}

/**
 * Get all date keys for a given month.
 * Returns an array of YYYY-MM-DD strings.
 */
export function getMonthDateKeys(year: number, month: number): string[] {
  const keys: string[] = [];
  const date = new Date(year, month, 1);

  while (date.getMonth() === month) {
    keys.push(formatDateKey(date));
    date.setDate(date.getDate() + 1);
  }

  return keys;
}

/**
 * Get the day of week (0 = Sunday, 6 = Saturday) for a date key.
 */
export function getDayOfWeek(dateKey: string): number {
  return parseDateKey(dateKey).getDay();
}

/**
 * Format a date key for display (e.g., "Dec 21, 2025").
 */
export function formatDisplayDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Check if a date key is today.
 */
export function isToday(dateKey: string): boolean {
  return dateKey === getTodayKey();
}

/**
 * Get the current year.
 */
export function getCurrentYear(): number {
  return new Date().getFullYear();
}

/**
 * Get the current month (0-indexed).
 */
export function getCurrentMonth(): number {
  return new Date().getMonth();
}

/**
 * Get the day of year (1-365/366) for a given date.
 * @param date Optional date, defaults to today
 */
export function getDayOfYear(date?: Date): number {
  const d = date || new Date();
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * Get the total number of days in a year (365 or 366).
 */
export function getDaysInYear(year?: number): number {
  const y = year || getCurrentYear();
  return new Date(y, 1, 29).getDate() === 29 ? 366 : 365;
}

/**
 * Calculate percentage through the year (0-100).
 */
export function getYearProgressPercentage(date?: Date): number {
  const d = date || new Date();
  const year = d.getFullYear();
  const dayOfYear = getDayOfYear(d);
  const totalDays = getDaysInYear(year);
  return Math.round((dayOfYear / totalDays) * 100);
}

