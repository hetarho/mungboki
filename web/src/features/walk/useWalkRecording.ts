import { useEffect, useRef, useState } from 'react'
import { dailyGoalMetersOf, type DogRepository } from '../../domain/dog.ts'
import { stepRatioInForce } from '../../domain/dogSteps.ts'
import type { ActiveWalk, ActiveWalkRepository } from '../../domain/walk/activeWalk.ts'
import type { PositionFailure, PositionSource } from '../../domain/walk/positionSource.ts'
import type { StepSource } from '../../domain/walk/stepSource.ts'
import type { WalkRepository } from '../../domain/walk/walk.ts'
import { WALK_CONFIG } from '../../domain/walk/walkConfig.ts'
import {
  IDLE_WALK_SESSION,
  restoreWalkSession,
  walkSessionReducer,
  type LiveWalkSession,
  type WalkSession,
} from '../../domain/walk/walkSession.ts'
import { useActiveWalkAutosave } from './useActiveWalkAutosave.ts'

export type WalkRecordingDeps = {
  positions: PositionSource
  steps: StepSource
  /** Keeps the screen on until the returned function is called. */
  keepScreenAwake: () => () => void
  /** Epoch milliseconds. */
  now: () => number
  activeWalk: ActiveWalkRepository
  walks: WalkRepository
  dog: DogRepository
}

/** What was found saved when the screen opened. */
type SavedWalk =
  | { status: 'loading' | 'none' | 'unreadable' }
  | { status: 'found'; activeWalk: ActiveWalk }

/** Wires the position source, the clock and storage to the walk session. */
export function useWalkRecording(deps: WalkRecordingDeps, onFinished: (walkId: string) => void) {
  const { positions, steps, keepScreenAwake, now, activeWalk, walks, dog } = deps
  const [session, setSession] = useState<WalkSession>(IDLE_WALK_SESSION)
  const [clock, setClock] = useState(now)
  const [saved, setSaved] = useState<SavedWalk>({ status: 'loading' })
  const [requesting, setRequesting] = useState(false)
  const [failure, setFailure] = useState<PositionFailure | null>(null)
  const [finishFailed, setFinishFailed] = useState(false)
  const stopWatching = useRef(() => {})
  const finishing = useRef(false)
  const saveFailed = useActiveWalkAutosave(session, activeWalk, now, finishing)

  useEffect(() => {
    let cancelled = false
    void activeWalk.load().then((result) => {
      if (cancelled) return
      if (!result.ok) setSaved({ status: 'unreadable' })
      else if (result.value) setSaved({ status: 'found', activeWalk: result.value })
      else setSaved({ status: 'none' })
    })
    return () => {
      cancelled = true
    }
  }, [activeWalk])

  useEffect(() => () => stopWatching.current(), [])

  const isLive = session.status === 'walking' || session.status === 'paused'
  useEffect(() => {
    if (!isLive) return
    const timer = setInterval(() => {
      const at = now()
      setClock(at)
      setSession((current) => walkSessionReducer(current, { type: 'tick', at }))
    }, WALK_CONFIG.tickEveryMs)
    return () => clearInterval(timer)
  }, [isLive, now])

  // Recording stops while the page is hidden (WALK-6), the same as across a reload.
  useEffect(() => {
    if (!isLive) return
    const followVisibility = () => {
      const type = document.visibilityState === 'hidden' ? 'hidden' : 'shown'
      const at = now()
      setClock(at)
      setSession((current) => walkSessionReducer(current, { type, at }))
    }
    document.addEventListener('visibilitychange', followVisibility)
    return () => document.removeEventListener('visibilitychange', followVisibility)
  }, [isLive, now])

  const isWalking = session.status === 'walking'
  useEffect(() => (isWalking ? keepScreenAwake() : undefined), [isWalking, keepScreenAwake])

  /**
   * Asks for location and opens the session on the first reading; a failure before that
   * opens nothing. Call it from a tap: iOS Safari asks only on a user gesture.
   */
  function track(open: (at: number) => WalkSession) {
    let opened = false
    setRequesting(true)
    setFailure(null)
    stopWatching.current()
    stopWatching.current = positions.watch((reading) => {
      if (!reading.ok) {
        if (!opened) {
          stopWatching.current()
          setRequesting(false)
          setFailure(reading.error)
        } else if (reading.error === 'denied') {
          // Other failures during a walk show as a lost signal.
          setFailure(reading.error)
        }
        return
      }
      if (!opened) {
        opened = true
        const at = now()
        setClock(at)
        setRequesting(false)
        setSession(open(at))
      }
      setFailure(null)
      setSession((current) =>
        walkSessionReducer(current, { type: 'positionReceived', point: reading.value }),
      )
    })
  }

  async function record(live: LiveWalkSession, at: number) {
    if (finishing.current) return
    const finished = walkSessionReducer(live, { type: 'finished', at })
    if (finished.status !== 'finished') return
    finishing.current = true
    setFinishFailed(false)
    const { startedAt, durationMs, distanceMeters, route } = finished
    // A walk has one start, so finishing it again replaces its record instead of adding one.
    const id = String(startedAt)
    // The goal and the step ratio in force now stay with the walk, whatever the profile says later.
    const loadedDog = await dog.load()
    const stepRatio = stepRatioInForce(loadedDog)
    const written = await walks.save({
      id,
      startedAt,
      durationMs,
      distanceMeters,
      route,
      goalMetersAtFinish: dailyGoalMetersOf(loadedDog),
      ownerSteps: steps.stepsOf(finished),
      ...(stepRatio !== null && { stepRatio }),
    })
    if (!written.ok) {
      finishing.current = false
      setFinishFailed(true)
      return
    }
    // Should this fail, the walk is offered back once more; its record is already safe.
    await activeWalk.clear()
    stopWatching.current()
    onFinished(id)
  }

  return {
    session,
    clock,
    saved,
    requesting,
    failure,
    saveFailed,
    finishFailed,
    start: () =>
      track((at) => walkSessionReducer(IDLE_WALK_SESSION, { type: 'started', at })),
    // Continuing means walking again, also when the walk was left paused.
    continueSaved: (walk: ActiveWalk) =>
      track((at) =>
        walkSessionReducer(restoreWalkSession(walk, at), { type: 'resumed', at }),
      ),
    cancelRequest: () => {
      stopWatching.current()
      setRequesting(false)
    },
    pause: () =>
      setSession((current) => walkSessionReducer(current, { type: 'paused', at: now() })),
    resume: () =>
      setSession((current) => walkSessionReducer(current, { type: 'resumed', at: now() })),
    finish: (live: LiveWalkSession) => void record(live, now()),
    finishSaved: (walk: ActiveWalk) => {
      const at = now()
      void record(restoreWalkSession(walk, at), at)
    },
  }
}
