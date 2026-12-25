import { WALK_CONFIG } from './walkConfig.ts'

/** `undefined` while the distance is too short for a meaningful pace. */
export function paceMinutesPerKm(durationMs: number, distanceMeters: number): number | undefined {
  if (distanceMeters < WALK_CONFIG.minPaceDistanceMeters) return undefined
  return durationMs / 60_000 / (distanceMeters / 1000)
}
