import { distanceMeters } from './distance.ts'
import type { TrackPoint } from './trackPoint.ts'
import { WALK_CONFIG } from './walkConfig.ts'

/** Where distance counting stands. Both are `null` until the first usable reading. */
export type PositionTrack = {
  /** The point distance is next measured from. */
  anchor: TrackPoint | null
  /** The latest accurate reading, which jumps are judged against. */
  previous: TrackPoint | null
}

/** Takes one reading into the track and says how much walked distance it adds. */
export function followPosition(
  { anchor, previous }: PositionTrack,
  point: TrackPoint,
): PositionTrack & { addedMeters: number } {
  const ignored = { anchor, previous, addedMeters: 0 }
  if (point.accuracyMeters > WALK_CONFIG.maxAccuracyMeters) return ignored
  const restarted = { anchor: point, previous: point, addedMeters: 0 }
  if (anchor === null || previous === null) return restarted
  const seconds = (point.timestamp - previous.timestamp) / 1000
  if (seconds <= 0) return ignored
  const reachMeters = seconds * WALK_CONFIG.maxSpeedMetersPerSecond
  const waiting = { anchor, previous: point, addedMeters: 0 }
  if (distanceMeters(previous, point) > reachMeters) return waiting
  const stepMeters = distanceMeters(anchor, point)
  // Only rejected jumps can leave the anchor this far behind: count again from here.
  if (stepMeters > reachMeters + WALK_CONFIG.minStepMeters) return restarted
  if (stepMeters < WALK_CONFIG.minStepMeters) return waiting
  return { anchor: point, previous: point, addedMeters: stepMeters }
}
