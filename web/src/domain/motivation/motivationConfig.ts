export const MOTIVE_CONFIG = {
  /** A day earns its stamp once its walks add up to this distance (MOTIVE-2). */
  minCountedMeters: 300,
  /** The local hours from which each greeting time of day starts. Night runs until the morning. */
  morningFromHour: 5,
  afternoonFromHour: 12,
  eveningFromHour: 18,
  nightFromHour: 22,
  /** How often an open screen looks whether a new local day has begun. */
  dayCheckEveryMs: 1_000,
  /** What grants the dog's wishes (MOTIVE-12). */
  wishTogetherMinutes: 15,
  /** Never more than the smallest daily goal, `DOG_CONFIG.goalMinKm`. */
  wishDistanceMeters: 500,
  wishSingleWalkMinutes: 20,
  /** An unhurried walk lasts at least this long and is slower than this pace. */
  wishUnhurriedMinutes: 10,
  wishUnhurriedPaceMinutesPerKm: 20,
} as const
