import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useRepositories } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

/** When the app opens with an unfinished walk, goes to the walking screen, which offers it back. */
export function useOfferUnfinishedWalk(): void {
  const { activeWalk } = useRepositories()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    if (pathname === ROUTE_PATHS.walking) return
    let cancelled = false
    void activeWalk.load().then((result) => {
      if (!cancelled && result.ok && result.value) void navigate(ROUTE_PATHS.walking)
    })
    return () => {
      cancelled = true
    }
    // Once, on open: later navigation must not be pulled back to the walk.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])
}
