import { DOG_STEPS_CONFIG } from '../dogStepsConfig.ts'

/** Where the owner's steps of a walk come from (ARCH-3). A real counter can replace the stand-in. */
export interface StepSource {
  /** The owner's steps over what was walked, as a whole number. */
  stepsOf(walked: { distanceMeters: number; durationMs: number }): number
}

/**
 * Stands in for a step counter: the walked distance ÷ the owner's stride (WALK-15).
 * Pauses and ignored readings add no distance, so they add no step either.
 */
export const distanceStepSource: StepSource = {
  stepsOf: ({ distanceMeters }) => Math.floor(distanceMeters / DOG_STEPS_CONFIG.ownerStrideMeters),
}
