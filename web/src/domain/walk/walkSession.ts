import type { ActiveWalk } from './activeWalk.ts'
import { followPosition, type PositionTrack } from './followPosition.ts'
import type { TrackPoint } from './trackPoint.ts'
import type { Walk } from './walk.ts'

/** A walk under way. It can be saved as an `ActiveWalk` as it is. */
export type LiveWalkSession = ActiveWalk &
  PositionTrack & {
    /** The latest reading of any accuracy, for the signal state. */
    lastReading: TrackPoint | null
  }

export type FinishedWalkSession = { status: 'finished' } & Pick<
  Walk,
  'startedAt' | 'durationMs' | 'distanceMeters' | 'route'
>

export type WalkSession = { status: 'idle' } | LiveWalkSession | FinishedWalkSession

/** Every `at` is in epoch milliseconds. */
export type WalkSessionEvent =
  | { type: 'started'; at: number }
  | { type: 'positionReceived'; point: TrackPoint }
  | { type: 'paused'; at: number }
  | { type: 'resumed'; at: number }
  | { type: 'finished'; at: number }
  | { type: 'tick'; at: number }

export const IDLE_WALK_SESSION: WalkSession = { status: 'idle' }

const NO_TRACK: PositionTrack = { anchor: null, previous: null }

function countTime(session: LiveWalkSession, at: number): LiveWalkSession {
  if (session.status !== 'walking' || at <= session.countedUntil) return session
  return {
    ...session,
    durationMs: session.durationMs + (at - session.countedUntil),
    countedUntil: at,
  }
}

function receivePosition(session: LiveWalkSession, point: TrackPoint): LiveWalkSession {
  if (session.status === 'paused') return { ...session, lastReading: point }
  const { anchor, previous, addedMeters } = followPosition(session, point)
  return {
    ...session,
    anchor,
    previous,
    lastReading: point,
    distanceMeters: session.distanceMeters + addedMeters,
    route: addedMeters > 0 ? extendRoute(session, point) : session.route,
  }
}

/**
 * The route grows only when distance is counted, so a point counting merely restarted from
 * (a first fix, a jump) is drawn once the walk really continued from it.
 */
function extendRoute({ route, anchor }: LiveWalkSession, point: TrackPoint): TrackPoint[] {
  if (anchor === null || route.at(-1) === anchor) return [...route, point]
  return [...route, anchor, point]
}

/** Continues a saved walk. The time and movement while the app was closed are not counted. */
export function restoreWalkSession(activeWalk: ActiveWalk, at: number): LiveWalkSession {
  return { ...activeWalk, ...NO_TRACK, countedUntil: at, lastReading: null }
}

/** An event that does not apply to the current state returns that state unchanged. */
export function walkSessionReducer(state: WalkSession, event: WalkSessionEvent): WalkSession {
  if (state.status === 'finished') return state
  if (state.status === 'idle') {
    if (event.type !== 'started') return state
    return {
      ...NO_TRACK,
      status: 'walking',
      startedAt: event.at,
      durationMs: 0,
      countedUntil: event.at,
      distanceMeters: 0,
      route: [],
      lastReading: null,
    }
  }
  switch (event.type) {
    case 'started':
      return state
    case 'positionReceived':
      return receivePosition(state, event.point)
    case 'tick':
      return countTime(state, event.at)
    case 'paused':
      if (state.status !== 'walking') return state
      return { ...countTime(state, event.at), status: 'paused' }
    case 'resumed':
      if (state.status !== 'paused') return state
      // Movement during the pause is not walked distance.
      return { ...state, ...NO_TRACK, status: 'walking', countedUntil: event.at }
    case 'finished': {
      const { startedAt, durationMs, distanceMeters, route } = countTime(state, event.at)
      return { status: 'finished', startedAt, durationMs, distanceMeters, route }
    }
  }
}
