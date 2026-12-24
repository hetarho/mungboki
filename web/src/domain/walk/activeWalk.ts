import type { Result } from '../result.ts'
import type { StorageError } from '../storageError.ts'
import type { TrackPoint } from './trackPoint.ts'

/** The walk in progress, saved so that a reload does not lose it. */
export type ActiveWalk = {
  status: 'walking' | 'paused'
  /** Epoch milliseconds. */
  startedAt: number
  /** Walking time counted so far, pauses excluded. */
  durationMs: number
  /** The moment `durationMs` is counted up to, in epoch milliseconds. */
  countedUntil: number
  distanceMeters: number
  route: TrackPoint[]
}

export interface ActiveWalkRepository {
  /** `null` when no walk is in progress. */
  load(): Promise<Result<ActiveWalk | null, StorageError>>
  save(activeWalk: ActiveWalk): Promise<Result<void, StorageError>>
  clear(): Promise<Result<void, StorageError>>
}
