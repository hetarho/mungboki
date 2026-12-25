// How many steps the dog takes while the owner takes one (DOG-7, DOG-8), and what that makes of a walk.
import type { Dog } from './dog.ts'
import { DOG_STEPS_CONFIG } from './dogStepsConfig.ts'
import type { Result } from './result.ts'
import type { StorageError } from './storageError.ts'

const withoutSpaces = (breed: string) => breed.replace(/\s/g, '')

const legFactors = new Map<string, number>(
  Object.entries(DOG_STEPS_CONFIG.breedLegFactors).map(([breed, factor]) => [withoutSpaces(breed), factor]),
)

const listedBreeds = new Map<string, string>(
  Object.keys(DOG_STEPS_CONFIG.breedLegFactors).map((breed) => [withoutSpaces(breed), breed]),
)

/** The listed spelling of a breed, matched ignoring spaces; `null` for an unlisted one (DOG-6). */
export function listedBreed(breed: string): string | null {
  return listedBreeds.get(withoutSpaces(breed)) ?? null
}

/** The breeds the form lists, in Korean alphabetical order with the mixed breed last (DOG-6). */
export const BREED_CHOICES: readonly string[] = [
  ...Object.keys(DOG_STEPS_CONFIG.breedLegFactors)
    .filter((breed) => breed !== DOG_STEPS_CONFIG.mixedBreed)
    .sort(),
  DOG_STEPS_CONFIG.mixedBreed,
]

/** The ratio worked out from breed and weight, to one decimal. `null` without a weight. */
export function defaultStepRatio(breed: string | undefined, weightKg: number | undefined): number | null {
  if (weightKg === undefined) return null
  const legFactor = legFactors.get(withoutSpaces(breed ?? '')) ?? DOG_STEPS_CONFIG.unlistedLegFactor
  const dogStepMeters = DOG_STEPS_CONFIG.stepLengthFactorMeters * Math.cbrt(weightKg) * legFactor
  return Math.round((DOG_STEPS_CONFIG.ownerStrideMeters / dogStepMeters) * 10) / 10
}

/** The ratio in force: what the owner observed, else the default. */
export function stepRatioOf(dog: Dog): number | null {
  return dog.observedStepRatio ?? defaultStepRatio(dog.breed, dog.weightKg)
}

/** The ratio in force now. `null` without a readable profile, or when the profile gives none. */
export function stepRatioInForce(loaded: Result<Dog | null, StorageError>): number | null {
  return loaded.ok && loaded.value ? stepRatioOf(loaded.value) : null
}

/** The dog's steps while the owner took `ownerSteps`, to a whole step (WALK-16). `null` without a ratio. */
export function dogStepsOf(ownerSteps: number, ratio: number | null): number | null {
  return ratio === null ? null : Math.round(ownerSteps * ratio)
}
