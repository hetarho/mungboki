import type { Result } from '../result.ts'
import type { StorageError } from '../storageError.ts'
import type { TrackPoint } from './trackPoint.ts'

/** A finished walk. */
export type Walk = {
  id: string
  /** Epoch milliseconds. */
  startedAt: number
  /** Walking time, pauses excluded. */
  durationMs: number
  distanceMeters: number
  route: TrackPoint[]
  /** The daily goal in force when the walk finished, so a later goal change leaves past days alone. */
  goalMetersAtFinish: number
}

export type WalkList = {
  /** Newest first. */
  walks: Walk[]
  /** Saved walks that could not be read. They stay in storage. */
  unreadable: { id: string; error: StorageError }[]
}

export interface WalkRepository {
  list(): Promise<Result<WalkList, StorageError>>
  /** `null` when there is no walk with this id. */
  find(id: string): Promise<Result<Walk | null, StorageError>>
  /** Adds the walk, or replaces the one with the same id. */
  save(walk: Walk): Promise<Result<void, StorageError>>
}
