import { PAW_STEP_CONFIG, type DogSize } from './pawStepConfig.ts'

/** Estimated paw landings (멍보) over a distance, rounded down. */
export function pawSteps(distanceMeters: number, size: DogSize): number {
  const { metersPerStep, roundingTolerance } = PAW_STEP_CONFIG
  return Math.floor(distanceMeters / metersPerStep[size] + roundingTolerance)
}

/** Whether a day's paw steps reach 만보. */
export function reachesCelebration(dayPawSteps: number): boolean {
  return dayPawSteps >= PAW_STEP_CONFIG.celebratedSteps
}
