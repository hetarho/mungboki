import { WALK_CONFIG } from './walkConfig.ts'

/** One minute per kilometer is this many milliseconds per meter. */
const MS_PER_METER_AT_ONE_MINUTE_PER_KM = 60_000 / 1000

/**
 * `undefined` while the distance is too short for a meaningful pace.
 * Divides only once: rounding in between would move a pace of exactly 12 off its limit.
 */
export function paceMinutesPerKm(durationMs: number, distanceMeters: number): number | undefined {
  if (distanceMeters < WALK_CONFIG.minPaceDistanceMeters) return undefined
  return durationMs / (distanceMeters * MS_PER_METER_AT_ONE_MINUTE_PER_KM)
}
