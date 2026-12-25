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
  /** A distance shorter than this has no pace, so no gait is shown. */
  minPaceDistanceMeters: 50,
  /** The dog is unhurried when the walk's pace is slower than this. */
  unhurriedAboveMinutesPerKm: 20,
  /** The dog is dashing when the walk's pace is faster than this. */
  dashingBelowMinutesPerKm: 12,
  /** A pace this close to a gait limit is on it: wider than rounding errors, finer than 1 ms of a walk. */
  gaitLimitToleranceMinutesPerKm: 1e-9,
  /** How often the elapsed time and the signal state are brought up to date. */
  tickEveryMs: 1_000,
  /** The walk in progress is saved at most this often, except when it pauses or resumes. */
  persistEveryMs: 5_000,
  /** Zoom level of the map that follows the walk. */
  mapZoom: 17,
  /** Radius of the dot that marks where the phone is on the map. */
  mapPositionRadiusPx: 8,
  /** Space kept around a finished route that is fitted to the map. */
  mapFitPaddingPx: 24,
} as const
