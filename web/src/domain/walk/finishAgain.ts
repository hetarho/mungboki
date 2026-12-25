import type { Walk } from './walk.ts'

/**
 * The record of a saved walk that is finished again (WALK-8). The goal and the step ratio stay
 * those of the first finish, and a copy holding no more walking than the record changes nothing.
 */
export function finishAgain(saved: Walk, again: Walk): Walk {
  if (again.durationMs <= saved.durationMs) return saved
  return { ...again, goalMetersAtFinish: saved.goalMetersAtFinish, stepRatio: saved.stepRatio }
}
