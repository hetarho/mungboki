import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { ActiveWalkRepository } from '../../domain/walk/activeWalk.ts'
import { WALK_CONFIG } from '../../domain/walk/walkConfig.ts'
import type { LiveWalkSession, WalkSession } from '../../domain/walk/walkSession.ts'

/**
 * Saves the walk under way as it changes, so that a reload does not lose it (WALK-7).
 * Nothing is saved while `finishing` is set. Returns whether the latest save failed.
 */
export function useActiveWalkAutosave(
  session: WalkSession,
  repository: ActiveWalkRepository,
  now: () => number,
  finishing: RefObject<boolean>,
): boolean {
  const [failed, setFailed] = useState(false)
  const latest = useRef(session)
  const lastSave = useRef<{ status: LiveWalkSession['status']; at: number } | null>(null)

  const save = useCallback(
    (live: LiveWalkSession) => {
      lastSave.current = { status: live.status, at: now() }
      void repository.save(live).then((result) => setFailed(!result.ok))
    },
    [repository, now],
  )

  useEffect(() => {
    latest.current = session
    if (session.status !== 'walking' && session.status !== 'paused') return
    if (finishing.current) return
    const last = lastSave.current
    const isRecent = last !== null && now() - last.at < WALK_CONFIG.persistEveryMs
    if (isRecent && last.status === session.status) return
    save(session)
  }, [session, save, now, finishing])

  // What the throttle still holds is saved when the page is hidden or the screen is left.
  useEffect(() => {
    const flush = () => {
      const live = latest.current
      if (live.status !== 'walking' && live.status !== 'paused') return
      if (!finishing.current) save(live)
    }
    const flushWhenHidden = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    document.addEventListener('visibilitychange', flushWhenHidden)
    return () => {
      document.removeEventListener('visibilitychange', flushWhenHidden)
      flush()
    }
  }, [save, finishing])

  return failed
}
