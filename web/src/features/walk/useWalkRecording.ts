import { useEffect, useRef, useState } from 'react'
import { dailyGoalMetersOf, type Dog, type DogRepository } from '../../domain/dog.ts'
import { stepRatioInForce } from '../../domain/dogSteps.ts'
import type { Result } from '../../domain/result.ts'
import type { StorageError } from '../../domain/storageError.ts'
import type { ActiveWalk, ActiveWalkRepository } from '../../domain/walk/activeWalk.ts'
import { finishAgain } from '../../domain/walk/finishAgain.ts'
import type { PositionFailure, PositionSource } from '../../domain/walk/positionSource.ts'
import { reconcile } from '../../domain/walk/reconcile.ts'
import type { StepSource } from '../../domain/walk/stepSource.ts'
import type { Walk, WalkRepository } from '../../domain/walk/walk.ts'
import { WALK_CONFIG } from '../../domain/walk/walkConfig.ts'
import {
  IDLE_WALK_SESSION,
  restoreWalkSession,
  walkSessionReducer,
  type FinishedWalkSession,
  type LiveWalkSession,
  type WalkSession,
} from '../../domain/walk/walkSession.ts'
import { keepCopy, keepRecord, offerBack, type FoundWalk, type WalkChoice } from './savedWalk.ts'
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
  | FoundWalk
  | WalkChoice

/** Why a finished walk is not saved yet. */
export type FinishProblem = 'notSaved' | 'profileUnreadable'

const NO_PROFILE: Result<Dog | null, StorageError> = { ok: true, value: null }

/** A walk has one start, so finishing it again finds its record instead of adding one. */
const recordIdOf = ({ startedAt }: Pick<Walk, 'startedAt'>) => String(startedAt)

/** The record saved under `id`, if any. A broken one counts as none: it is replaced. */
async function findRecord(
  walks: WalkRepository,
  id: string,
): Promise<Result<Walk | null, StorageError>> {
  const found = await walks.find(id)
  return !found.ok && found.error === 'invalid' ? { ok: true, value: null } : found
}

/** Wires the position source, the clock and storage to the walk session. */
export function useWalkRecording(deps: WalkRecordingDeps, onFinished: (walkId: string) => void) {
  const { positions, steps, keepScreenAwake, now, activeWalk, walks, dog } = deps
  const [session, setSession] = useState<WalkSession>(IDLE_WALK_SESSION)
  const [clock, setClock] = useState(now)
  const [saved, setSaved] = useState<SavedWalk>({ status: 'loading' })
  const [requesting, setRequesting] = useState(false)
  const [failure, setFailure] = useState<PositionFailure | null>(null)
  const [finishProblem, setFinishProblem] = useState<FinishProblem | null>(null)
  const stopWatching = useRef(() => {})
  const finishing = useRef(false)
  const saveFailed = useActiveWalkAutosave(session, activeWalk, now, finishing)

  useEffect(() => {
    let cancelled = false
    async function look(): Promise<SavedWalk> {
      const loaded = await activeWalk.load()
      if (!loaded.ok) return { status: 'unreadable' }
      if (!loaded.value) return { status: 'none' }
      const record = await findRecord(walks, recordIdOf(loaded.value))
      if (record.ok) return offerBack(record.value, loaded.value)
      return {
        status: 'found',
        activeWalk: loaded.value,
        canContinue: false,
        replacesRecord: false,
      }
    }
    void look().then((found) => {
      if (!cancelled) setSaved(found)
    })
    return () => {
      cancelled = true
    }
  }, [activeWalk, walks])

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

  /**
   * Saves the finished walk. While the dog profile cannot be read nothing is saved, unless the
   * owner chose to go `withoutProfile` (WALK-8). Nor is anything saved when the walk turns out
   * to have a record it cannot be joined with: the owner is asked first.
   */
  async function record(live: LiveWalkSession, at: number, withoutProfile: boolean) {
    if (finishing.current) return
    const finished = walkSessionReducer(live, { type: 'finished', at })
    if (finished.status !== 'finished') return
    finishing.current = true
    setFinishProblem(null)
    const giveUp = (problem: FinishProblem) => {
      finishing.current = false
      setFinishProblem(problem)
    }
    const id = recordIdOf(finished)
    const store = async (walk: Walk) => {
      const written = await walks.save(walk)
      if (!written.ok) return giveUp('notSaved')
      // Should this fail, the walk is offered back once more; its record is already safe.
      await activeWalk.clear()
      stopWatching.current()
      onFinished(id)
    }
    const earlier = await findRecord(walks, id)
    // A record that cannot be reached may hold an earlier finish.
    if (!earlier.ok) return giveUp('notSaved')
    const first = earlier.value
    const replacesRecord = saved.status === 'found' && saved.replacesRecord
    const reconciled = first && !replacesRecord ? reconcile(first, finished) : null
    if (first && reconciled?.kind === 'choice') {
      const asked = await ask(first, live, finished, at)
      return asked ? undefined : giveUp('notSaved')
    }
    if (first && reconciled?.kind === 'record') return store(first)
    const { durationMs, distanceMeters, route } =
      reconciled?.kind === 'joined' ? reconciled : finished
    // The goal and the step ratio in force now stay with the walk, whatever the profile says later.
    // The owner's choice to go without the profile holds even if it can be read again by now.
    const loadedDog = withoutProfile ? NO_PROFILE : await dog.load()
    if (!first && !loadedDog.ok) return giveUp('profileUnreadable')
    const stepRatio = stepRatioInForce(loadedDog)
    const walk: Walk = {
      id,
      startedAt: finished.startedAt,
      durationMs,
      distanceMeters,
      route,
      goalMetersAtFinish: dailyGoalMetersOf(loadedDog),
      ownerSteps: steps.stepsOf({ distanceMeters, durationMs }),
      ...(stepRatio !== null && { stepRatio }),
    }
    return store(first ? finishAgain(first, walk) : walk)
  }

  /**
   * Closes the walk under way, if there is one, and asks which of the two to keep (WALK-8).
   * Returns false, with the walk still under way, when its latest state cannot be saved.
   */
  async function ask(
    first: Walk,
    live: LiveWalkSession,
    finished: FinishedWalkSession,
    at: number,
  ): Promise<boolean> {
    const { startedAt, durationMs, distanceMeters, route } = finished
    const copy: ActiveWalk = {
      status: live.status,
      startedAt,
      durationMs,
      countedUntil: at,
      distanceMeters,
      route,
    }
    if (isLive) {
      // The autosave may be seconds behind, and there is nothing left for it to save from.
      const written = await activeWalk.save(copy)
      if (!written.ok) return false
      stopWatching.current()
      setSession(IDLE_WALK_SESSION)
    }
    finishing.current = false
    setSaved(offerBack(first, copy))
    return true
  }

  return {
    session,
    clock,
    saved,
    requesting,
    failure,
    saveFailed,
    finishProblem,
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
    keepRecord: ({ record: first, copy }: WalkChoice) => setSaved(keepRecord(first, copy)),
    keepCopy: ({ copy }: WalkChoice) => setSaved(keepCopy(copy)),
    finish: (live: LiveWalkSession, withoutProfile = false) =>
      void record(live, now(), withoutProfile),
    finishSaved: (walk: ActiveWalk, withoutProfile = false) => {
      const at = now()
      void record(restoreWalkSession(walk, at), at, withoutProfile)
    },
  }
}
