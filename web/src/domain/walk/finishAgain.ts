import type { Walk } from './walk.ts'

/**
 * The record of a saved walk finished again: its goal and step ratio stay those of the first finish
 * (WALK-8). A walk first saved without the owner's steps never gets them afterwards (WALK-15).
 */
export function finishAgain(saved: Walk, again: Walk): Walk {
  return {
    ...again,
    goalMetersAtFinish: saved.goalMetersAtFinish,
    ownerSteps: saved.ownerSteps === undefined ? undefined : again.ownerSteps,
    stepRatio: saved.stepRatio,
  }
}
