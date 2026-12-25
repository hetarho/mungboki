import { paceMinutesPerKm } from './pace.ts'
import { WALK_CONFIG } from './walkConfig.ts'

/** How the dog is walking, from slowest to fastest. */
export type Gait = 'unhurried' | 'trotting' | 'dashing'

/** `undefined` while the distance is too short for a meaningful pace. */
export function gaitOf(durationMs: number, distanceMeters: number): Gait | undefined {
  const pace = paceMinutesPerKm(durationMs, distanceMeters)
  if (pace === undefined) return undefined
  const tolerance = WALK_CONFIG.gaitLimitToleranceMinutesPerKm
  if (pace > WALK_CONFIG.unhurriedAboveMinutesPerKm + tolerance) return 'unhurried'
  if (pace < WALK_CONFIG.dashingBelowMinutesPerKm - tolerance) return 'dashing'
  return 'trotting'
}
