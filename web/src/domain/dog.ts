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

/** The daily goal in force now. Without a readable profile the default applies (DOG-2). */
export function dailyGoalMetersOf(loaded: Result<Dog | null, StorageError>): number {
  const goalKm = loaded.ok && loaded.value ? loaded.value.dailyGoalKm : DOG_CONFIG.goalDefaultKm
  return goalKm * 1000
}

/** The breed as the owner typed it, if there is one to read. */
export function dogBreedOf(loaded: Result<Dog | null, StorageError>): string | undefined {
  return loaded.ok ? loaded.value?.breed : undefined
}

/** The name to call the dog by, also when no profile is saved or it cannot be read. */
export function dogNameOf(loaded: Result<Dog | null, StorageError>): string {
  return loaded.ok && loaded.value ? loaded.value.name : DOG_CONFIG.unnamedName
}
