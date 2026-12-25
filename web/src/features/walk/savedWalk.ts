import type { ActiveWalk } from '../../domain/walk/activeWalk.ts'
import { reconcile, type OwnLengths } from '../../domain/walk/reconcile.ts'
import type { Walk } from '../../domain/walk/walk.ts'

/** The unfinished walk as it is offered back. */
export type FoundWalk = {
  status: 'found'
  activeWalk: ActiveWalk
  /** Without knowing whether the walk has a record, it can be finished but not continued (WALK-8). */
  canContinue: boolean
  /** The owner chose this walk over its longer or different record, which finishing replaces. */
  replacesRecord: boolean
}

/** A record and a copy of the same walk that cannot be joined: the owner keeps one (WALK-8). */
export type WalkChoice = { status: 'choose'; record: Walk; copy: ActiveWalk } & OwnLengths

/** What to offer back for an unfinished `copy` of a walk that may have a `record`. */
export function offerBack(record: Walk | null, copy: ActiveWalk): FoundWalk | WalkChoice {
  if (!record) return found(copy)
  const reconciled = reconcile(record, copy)
  if (reconciled.kind === 'record') return keepRecord(record, copy)
  if (reconciled.kind === 'joined') return found(withWalked(copy, reconciled))
  const { onlyInRecordMeters, onlyInCopyMeters } = reconciled
  return { status: 'choose', record, copy, onlyInRecordMeters, onlyInCopyMeters }
}

export function keepRecord(record: Walk, copy: ActiveWalk): FoundWalk {
  return found(withWalked(copy, record))
}

export function keepCopy(copy: ActiveWalk): FoundWalk {
  return { ...found(copy), replacesRecord: true }
}

function found(activeWalk: ActiveWalk): FoundWalk {
  return { status: 'found', activeWalk, canContinue: true, replacesRecord: false }
}

function withWalked(
  copy: ActiveWalk,
  { durationMs, distanceMeters, route }: Pick<Walk, 'durationMs' | 'distanceMeters' | 'route'>,
): ActiveWalk {
  return { ...copy, durationMs, distanceMeters, route }
}
