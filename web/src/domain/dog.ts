import { DOG_CONFIG } from './dogConfig.ts'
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

/** Turns a picked picture into the small data URL that is saved. */
export type PhotoResizer = (photo: Blob) => Promise<Result<string, 'unreadable'>>

/** The name to call the dog by, also when no profile is saved or it cannot be read. */
export function dogNameOf(loaded: Result<Dog | null, StorageError>): string {
  return loaded.ok && loaded.value ? loaded.value.name : DOG_CONFIG.unnamedName
}
