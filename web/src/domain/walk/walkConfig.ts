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
  /** How often the elapsed time and the signal state are brought up to date. */
  tickEveryMs: 1_000,
  /** The walk in progress is saved at most this often, except when it pauses or resumes. */
  persistEveryMs: 5_000,
  /** A route this much longer or shorter than its counted distance has a break in it (WALK-8). */
  joinToleranceMeters: 1,
  /** A walk counting this much less time than its route took has a break in it (WALK-8). */
  joinToleranceMs: 1_000,
  /** Zoom level of the map that follows the walk. */
  mapZoom: 17,
  /** Radius of the dot that marks where the phone is on the map. */
  mapPositionRadiusPx: 8,
  /** Space kept around a finished route that is fitted to the map. */
  mapFitPaddingPx: 24,
  /** Side of the square ground cells the territory is counted in (WALK-14). */
  territoryCellMeters: 25,
  /** Route points at most this far apart also count the cells on the line between them. */
  territoryLineMaxMeters: 60,
  /** The result screen says nothing about less new territory than this. */
  territoryMentionMeters: 50,
  /** Territory lengths are rounded down to a multiple of this. */
  territoryRoundingMeters: 10,
} as const
