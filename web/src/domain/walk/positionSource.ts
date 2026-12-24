import type { Result } from '../result.ts'
import type { TrackPoint } from './trackPoint.ts'

/**
 * Why the position cannot be read.
 * - `denied`: the owner or the browser refused location access.
 * - `unsupported`: this browser has no location access.
 * - `unavailable`: no position can be found right now.
 */
export type PositionFailure = 'denied' | 'unsupported' | 'unavailable'

export interface PositionSource {
  /** Reports each reading or failure until the returned function is called. */
  watch(onReading: (reading: Result<TrackPoint, PositionFailure>) => void): () => void
}
