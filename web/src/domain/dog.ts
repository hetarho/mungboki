import type { Result } from './result.ts'
import type { StorageError } from './storageError.ts'

export type Dog = {
  name: string
  breed?: string
  birthYear?: number
  /** Downscaled image as a data URL. */
  photoDataUrl?: string
  dailyGoalKm: number
}

export interface DogRepository {
  /** `null` when no dog has been saved. */
  load(): Promise<Result<Dog | null, StorageError>>
  save(dog: Dog): Promise<Result<void, StorageError>>
}
