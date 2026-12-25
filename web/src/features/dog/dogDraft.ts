// What the dog form holds while the owner types, and how it becomes a profile.
import type { Dog } from '../../domain/dog.ts'
import { DOG_CONFIG } from '../../domain/dogConfig.ts'
import { defaultStepRatio, listedBreed } from '../../domain/dogSteps.ts'
import { DOG_STEPS_CONFIG } from '../../domain/dogStepsConfig.ts'
import type { Result } from '../../domain/result.ts'

export type DogDraft = {
  name: string
  breed: string
  /** 직접 입력 is picked: the breed is typed instead of picked from the list. */
  breedTyped: boolean
  weightKg: string
  observedStepRatio: string
  birthYear: string
  photoDataUrl?: string
  dailyGoalKm: number
}

export function draftOf(dog: Dog | null): DogDraft {
  const breed = dog?.breed ?? ''
  const listed = listedBreed(breed)
  return {
    name: dog?.name ?? '',
    breed: listed ?? breed,
    breedTyped: listed === null && breed.trim() !== '',
    weightKg: dog?.weightKg?.toString() ?? '',
    observedStepRatio: dog?.observedStepRatio?.toString() ?? '',
    birthYear: dog?.birthYear?.toString() ?? '',
    photoDataUrl: dog?.photoDataUrl,
    dailyGoalKm: dog?.dailyGoalKm ?? DOG_CONFIG.goalDefaultKm,
  }
}

/** A typed number with at most one decimal, within the limits; `null` otherwise. */
function decimalWithin(text: string, min: number, max: number): number | null {
  const typed = text.trim()
  if (!/^\d+(\.\d)?$/.test(typed)) return null
  const value = Number(typed)
  return value >= min && value <= max ? value : null
}

function weightOf(draft: DogDraft): number | null {
  return decimalWithin(draft.weightKg, DOG_STEPS_CONFIG.weightMinKg, DOG_STEPS_CONFIG.weightMaxKg)
}

/** The default ratio for what is typed so far, once the weight is a usable one (DOG-8). */
export function draftDefaultRatio(draft: DogDraft): number | null {
  return defaultStepRatio(draft.breed, weightOf(draft) ?? undefined)
}

export type DogDraftError = 'name' | 'breed' | 'weight' | 'ratio' | 'birthYear'

/** The profile to save. The observed ratio and birth year may be left empty (DOG-1, DOG-8). */
export function dogOf(draft: DogDraft, currentYear: number): Result<Dog, DogDraftError> {
  const name = draft.name.trim()
  if (!name) return { ok: false, error: 'name' }

  const breed = draft.breed.trim()
  if (!breed) return { ok: false, error: 'breed' }

  const weightKg = weightOf(draft)
  if (weightKg === null) return { ok: false, error: 'weight' }

  let observedStepRatio: number | undefined
  if (draft.observedStepRatio.trim()) {
    const { observedRatioMin, observedRatioMax } = DOG_STEPS_CONFIG
    const ratio = decimalWithin(draft.observedStepRatio, observedRatioMin, observedRatioMax)
    if (ratio === null) return { ok: false, error: 'ratio' }
    observedStepRatio = ratio
  }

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
      breed,
      weightKg,
      observedStepRatio,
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
