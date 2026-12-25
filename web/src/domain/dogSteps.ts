// How many steps the dog takes while the owner takes one (DOG-7, DOG-8).
import type { Dog } from './dog.ts'
import { DOG_STEPS_CONFIG } from './dogStepsConfig.ts'

const withoutSpaces = (breed: string) => breed.replace(/\s/g, '')

const legFactors = new Map<string, number>(
  Object.entries(DOG_STEPS_CONFIG.breedLegFactors).map(([breed, factor]) => [withoutSpaces(breed), factor]),
)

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
