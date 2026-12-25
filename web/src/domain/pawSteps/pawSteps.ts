import { PAW_STEP_CONFIG, type DogSize } from './pawStepConfig.ts'

const CENTIMETERS_PER_METER = 100

/**
 * Estimated paw landings (멍보) over a distance, rounded down. The nearest count is checked against
 * the distance it takes, because flooring the quotient loses finished steps: 100.8 / 0.1 < 1008.
 */
export function pawSteps(distanceMeters: number, size: DogSize): number {
  const stepCentimeters = PAW_STEP_CONFIG.centimetersPerStep[size]
  const nearest = Math.round((distanceMeters * CENTIMETERS_PER_METER) / stepCentimeters)
  const isFinished = (nearest * stepCentimeters) / CENTIMETERS_PER_METER <= distanceMeters
  return isFinished ? nearest : nearest - 1
}

/** Whether a day's paw steps reach 만보. */
export function reachesCelebration(dayPawSteps: number): boolean {
  return dayPawSteps >= PAW_STEP_CONFIG.celebratedSteps
}
