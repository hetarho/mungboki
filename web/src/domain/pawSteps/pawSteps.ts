import { PAW_STEP_CONFIG, type DogSize } from './pawStepConfig.ts'

const CENTIMETERS_PER_METER = 100

/**
 * Finished steps of one length over a distance. The nearest count is checked against the distance
 * it takes, because flooring the quotient loses finished steps: 100.8 / 0.1 < 1008.
 */
function finishedSteps(distanceMeters: number, stepCentimeters: number): number {
  const nearest = Math.round((distanceMeters * CENTIMETERS_PER_METER) / stepCentimeters)
  const isFinished = (nearest * stepCentimeters) / CENTIMETERS_PER_METER <= distanceMeters
  return isFinished ? nearest : nearest - 1
}

/** Estimated paw landings (멍보) over a distance, rounded down. */
export function pawSteps(distanceMeters: number, size: DogSize): number {
  return finishedSteps(distanceMeters, PAW_STEP_CONFIG.centimetersPerStep[size])
}

/** The owner's estimated steps over the same distance, rounded down. */
export function ownerSteps(distanceMeters: number): number {
  return finishedSteps(distanceMeters, PAW_STEP_CONFIG.ownerCentimetersPerStep)
}

/**
 * How many times the owner's steps the dog's paw steps are, to one decimal. `undefined` for a walk
 * too short to compare.
 */
export function pawStepRatio(distanceMeters: number, size: DogSize): number | undefined {
  if (distanceMeters < PAW_STEP_CONFIG.minComparedMeters) return undefined
  return Number((pawSteps(distanceMeters, size) / ownerSteps(distanceMeters)).toFixed(1))
}

/** Whether a day's paw steps reach 만보. */
export function reachesCelebration(dayPawSteps: number): boolean {
  return dayPawSteps >= PAW_STEP_CONFIG.celebratedSteps
}
