export const MOTIVE_CONFIG = {
  /** A day earns its stamp once its walks add up to this distance (MOTIVE-2). */
  minCountedMeters: 300,
  /** The local hours from which each greeting time of day starts. Night runs until the morning. */
  morningFromHour: 5,
  afternoonFromHour: 12,
  eveningFromHour: 18,
  nightFromHour: 22,
  /** How often an open Home looks whether the local date has changed. */
  dateCheckEveryMs: 10_000,
} as const
