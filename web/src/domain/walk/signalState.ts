import type { TrackPoint } from './trackPoint.ts'
import { WALK_CONFIG } from './walkConfig.ts'

export type SignalState = 'good' | 'weak' | 'lost'

export function signalState(lastReading: TrackPoint | null, now: number): SignalState {
  if (lastReading === null || now - lastReading.timestamp > WALK_CONFIG.signalLostAfterMs) {
    return 'lost'
  }
  return lastReading.accuracyMeters > WALK_CONFIG.weakAccuracyMeters ? 'weak' : 'good'
}
