// What the dog form holds while the owner types, and how it becomes a profile.
import type { Dog } from '../../domain/dog.ts'
import { DOG_CONFIG } from '../../domain/dogConfig.ts'
import type { Result } from '../../domain/result.ts'

export type DogDraft = {
  name: string
  breed: string
  birthYear: string
  photoDataUrl?: string
  dailyGoalKm: number
}

export function draftOf(dog: Dog | null): DogDraft {
  return {
    name: dog?.name ?? '',
    breed: dog?.breed ?? '',
    birthYear: dog?.birthYear?.toString() ?? '',
    photoDataUrl: dog?.photoDataUrl,
    dailyGoalKm: dog?.dailyGoalKm ?? DOG_CONFIG.goalDefaultKm,
  }
}

/** The profile to save. Breed and birth year may be left empty (DOG-1). */
export function dogOf(draft: DogDraft, currentYear: number): Result<Dog, 'name' | 'birthYear'> {
  const name = draft.name.trim()
  if (!name) return { ok: false, error: 'name' }

  const year = draft.birthYear.trim()
  const birthYear = year ? Number(year) : undefined
  const oldestYear = currentYear - DOG_CONFIG.oldestAgeYears
  if (
    birthYear !== undefined &&
    !(Number.isInteger(birthYear) && birthYear >= oldestYear && birthYear <= currentYear)
  ) {
    return { ok: false, error: 'birthYear' }
  }

  return {
    ok: true,
    value: {
      name,
      breed: draft.breed.trim() || undefined,
      birthYear,
      photoDataUrl: draft.photoDataUrl,
      dailyGoalKm: draft.dailyGoalKm,
    },
  }
}

/** The goal one step up or down, held within its limits (DOG-2). */
export function stepGoal(goalKm: number, direction: 1 | -1): number {
  const next = goalKm + direction * DOG_CONFIG.goalStepKm
  return Math.min(DOG_CONFIG.goalMaxKm, Math.max(DOG_CONFIG.goalMinKm, next))
}
