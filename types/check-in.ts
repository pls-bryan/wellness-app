/**
 * Core data model for the wellness app.
 *
 * Each day has at most one check-in record, keyed by local date (YYYY-MM-DD).
 * The level uses a simple 3-state scale that maps to Low/Neutral/High.
 */

/** The three possible mood states */
export type MoodLevel = -1 | 0 | 1;

/** Human-readable labels for each mood level */
export const MoodLabels: Record<MoodLevel, string> = {
  [-1]: 'Low',
  [0]: 'Neutral',
  [1]: 'High',
};

/** A single day's check-in record */
export type CheckIn = {
  /** Local date in YYYY-MM-DD format (the primary key) */
  date: string;
  /** The mood level: -1 (Low), 0 (Neutral), 1 (High) */
  level: MoodLevel;
  /** Optional short note (max 30 chars) */
  note?: string;
  /** When this record was first created (ms since epoch) */
  createdAt: number;
  /** When this record was last updated (ms since epoch) */
  updatedAt: number;
};

/**
 * The shape of all stored check-ins.
 * Keys are date strings (YYYY-MM-DD), values are CheckIn records.
 */
export type CheckInStore = Record<string, CheckIn>;

