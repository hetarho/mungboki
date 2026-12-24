export const WALK_CONFIG = {
  /** A reading less accurate than this adds no distance. */
  maxAccuracyMeters: 30,
  /** Movement between two readings faster than this is a jump no dog walk could make. */
  maxSpeedMetersPerSecond: 7,
  /** Movement shorter than this from the last counted point is standing-still drift. */
  minStepMeters: 3,
  /** The signal is lost when no reading has arrived for longer than this. */
  signalLostAfterMs: 15_000,
  /** The signal is weak when the latest reading is less accurate than this. */
  weakAccuracyMeters: 20,
  /** No pace is shown for a distance shorter than this. */
  minPaceDistanceMeters: 50,
} as const
