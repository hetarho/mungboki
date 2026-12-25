// The record of a saved walk and an unfinished copy of the same walk, brought together (WALK-8).
import { distanceMeters } from './distance.ts'
import type { TrackPoint } from './trackPoint.ts'
import type { Walk } from './walk.ts'
import { WALK_CONFIG } from './walkConfig.ts'

type Route = readonly TrackPoint[]
type Walked = Pick<Walk, 'durationMs' | 'distanceMeters' | 'route'>
type Recorded = Walked & Pick<Walk, 'startedAt'>

/** Roughly how much route only one of the two holds. */
export type OwnLengths = { onlyInRecordMeters: number; onlyInCopyMeters: number }

export type Reconciled =
  /** The record holds everything as it is. */
  | { kind: 'record' }
  /** One walk holding the whole route of both. */
  | ({ kind: 'joined' } & Walked)
  /** Each holds route the other lacks and what they share is uncertain: the owner chooses. */
  | ({ kind: 'choice' } & OwnLengths)

const keyOf = ({ timestamp, latitude, longitude }: TrackPoint) =>
  `${timestamp}:${latitude}:${longitude}`

/** The points of `route` that `other` lacks. */
function pointsMissingIn(other: Route, route: Route): Set<TrackPoint> {
  const known = new Set(other.map(keyOf))
  return new Set(route.filter((point) => !known.has(keyOf(point))))
}

/** The length of the line from each point of the route to the next. */
function stepsAlong(route: Route): number[] {
  return route.slice(1).map((point, index) => distanceMeters(route[index], point))
}

const sum = (lengths: number[]) => lengths.reduce((total, length) => total + length, 0)

/**
 * Without a pause, a hidden stretch or a jump, every step along the route was counted. Counting
 * that restarted close by leaves a step too short to have been counted.
 */
function isUnbroken({ startedAt, durationMs, distanceMeters: counted, route }: Recorded): boolean {
  const steps = stepsAlong(route)
  const last = route.at(-1)
  return (
    steps.every((step) => step >= WALK_CONFIG.minStepMeters) &&
    Math.abs(sum(steps) - counted) <= WALK_CONFIG.joinToleranceMeters &&
    (!last || last.timestamp - startedAt <= durationMs + WALK_CONFIG.joinToleranceMs)
  )
}

function sharedStart(record: Route, copy: Route): number {
  const differsAt = record.findIndex(
    (point, index) => index >= copy.length || keyOf(point) !== keyOf(copy[index]),
  )
  return differsAt === -1 ? record.length : differsAt
}

/** The record's route, then the copy's own part, or `null` when what they share is uncertain. */
function join(
  record: Recorded,
  copy: Walked,
  onlyInRecord: ReadonlySet<TrackPoint>,
  onlyInCopy: ReadonlySet<TrackPoint>,
): Walked | null {
  const sharedCount = sharedStart(record.route, copy.route)
  const recordRest = record.route.slice(sharedCount)
  const copyRest = copy.route.slice(sharedCount)
  const sharesOnlyStart =
    recordRest.length === onlyInRecord.size && copyRest.length === onlyInCopy.size
  const recordEnd = recordRest.at(-1)
  const copyStart = copyRest.at(0)
  if (!sharesOnlyStart || !recordEnd || !copyStart) return null
  if (copyStart.timestamp <= recordEnd.timestamp || !isUnbroken(record)) return null

  // The copy was last saved before this point added distance, so the record's time from here on
  // is surely not in the copy. A route opens with the point counting started from.
  const firstCounted = recordRest.at(sharedCount === 0 ? 1 : 0)
  const restMs = firstCounted
    ? Math.max(0, record.durationMs - (firstCounted.timestamp - record.startedAt))
    : 0
  const sharedMeters = sum(stepsAlong(record.route.slice(0, sharedCount)))
  return {
    durationMs: Math.max(record.durationMs, copy.durationMs + restMs),
    distanceMeters: record.distanceMeters + copy.distanceMeters - sharedMeters,
    route: [...record.route, ...copyRest],
  }
}

/** The length of the steps that lead to one of the `own` points, breaks included. */
function lengthTo(own: ReadonlySet<TrackPoint>, route: Route): number {
  return sum(stepsAlong(route).filter((_, index) => own.has(route[index + 1])))
}

function ownLengths(
  record: Walked,
  copy: Walked,
  onlyInRecord: ReadonlySet<TrackPoint>,
  onlyInCopy: ReadonlySet<TrackPoint>,
): OwnLengths {
  // What they share counts the same in both, so the own parts differ by as much as the totals.
  // That leaves out a break, as while the app was closed, unless both own parts have one.
  const copyAhead = copy.distanceMeters - record.distanceMeters
  const onlyInRecordMeters = Math.max(
    0,
    -copyAhead,
    Math.min(
      record.distanceMeters,
      lengthTo(onlyInRecord, record.route),
      lengthTo(onlyInCopy, copy.route) - copyAhead,
    ),
  )
  return { onlyInRecordMeters, onlyInCopyMeters: onlyInRecordMeters + copyAhead }
}

/**
 * What to make of a saved walk whose unfinished copy is still there. It compares points, not
 * totals, so reconciling the outcome with the same copy again changes nothing.
 */
export function reconcile(record: Recorded, copy: Walked): Reconciled {
  const onlyInRecord = pointsMissingIn(copy.route, record.route)
  const onlyInCopy = pointsMissingIn(record.route, copy.route)
  if (onlyInRecord.size === 0) {
    if (onlyInCopy.size === 0 && copy.durationMs <= record.durationMs) return { kind: 'record' }
    const { distanceMeters, route } = copy
    const durationMs = Math.max(record.durationMs, copy.durationMs)
    return { kind: 'joined', durationMs, distanceMeters, route }
  }
  if (onlyInCopy.size === 0) return { kind: 'record' }
  const joined = join(record, copy, onlyInRecord, onlyInCopy)
  if (joined) return { kind: 'joined', ...joined }
  return { kind: 'choice', ...ownLengths(record, copy, onlyInRecord, onlyInCopy) }
}
