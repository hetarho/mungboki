import type { Walk } from './walk.ts'

/** The record of a saved walk finished again: its goal and step ratio stay those of the first finish (WALK-8). */
export function finishAgain(saved: Walk, again: Walk): Walk {
  return { ...again, goalMetersAtFinish: saved.goalMetersAtFinish, stepRatio: saved.stepRatio }
}
