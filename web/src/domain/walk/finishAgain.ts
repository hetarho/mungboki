// A walk whose record is saved but whose unfinished copy is still offered back (WALK-8).
import type { ActiveWalk } from './activeWalk.ts'
import type { Walk } from './walk.ts'

type Walked = Pick<Walk, 'durationMs' | 'distanceMeters'>

/** The copy is saved every few seconds, so one left from before the finish lags behind the record. */
function goesBeyond(saved: Walked, copy: Walked): boolean {
  return copy.durationMs > saved.durationMs && copy.distanceMeters >= saved.distanceMeters
}

/** What to offer back for an unfinished copy: the walk as its record has it, unless the copy holds more. */
export function catchUpWithRecord(copy: ActiveWalk, saved: Walk | null): ActiveWalk {
  if (!saved || goesBeyond(saved, copy)) return copy
  const { durationMs, distanceMeters, route } = saved
  return { ...copy, durationMs, distanceMeters, route }
}

/**
 * The record of a saved walk that is finished again. The goal and the step ratio stay those of
 * the first finish, and a copy holding no more walking than the record changes nothing.
 */
export function finishAgain(saved: Walk, again: Walk): Walk {
  if (!goesBeyond(saved, again)) return saved
  return { ...again, goalMetersAtFinish: saved.goalMetersAtFinish, stepRatio: saved.stepRatio }
}
