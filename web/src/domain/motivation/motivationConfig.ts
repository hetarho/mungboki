export const MOTIVE_CONFIG = {
  /** A day earns its stamp once its walks add up to this distance (MOTIVE-2). */
  minCountedMeters: 300,
  /** The local hours from which each greeting time of day starts. Night runs until the morning. */
  morningFromHour: 5,
  afternoonFromHour: 12,
  eveningFromHour: 18,
  nightFromHour: 22,
  /** The local hours between which the dog's diary sees neither dawn nor night (MOTIVE-11). */
  diaryDawnUntilHour: 7,
  diaryNightFromHour: 21,
  /** A walk of at least this duration is a long one in the diary. */
  diaryLongFromMs: 45 * 60_000,
  /** A walk of at least this duration and slower than this pace is an unhurried one in the diary. */
  diaryUnhurriedFromMs: 20 * 60_000,
  diaryUnhurriedSlowerThanMinutesPerKm: 25,
} as const
