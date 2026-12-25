import { startTransition, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useRepositories } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

/**
 * On mount, goes to the walking screen if a walk is unfinished, which offers it back.
 * False until that is known: a screen shown earlier could redirect away from the offer.
 */
export function useOfferUnfinishedWalk(): boolean {
  const { activeWalk } = useRepositories()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [isChecked, setChecked] = useState(pathname === ROUTE_PATHS.walking)

  useEffect(() => {
    if (isChecked) return
    let cancelled = false
    void activeWalk.load().then((result) => {
      if (cancelled) return
      if (result.ok && result.value) void navigate(ROUTE_PATHS.walking)
      // A transition like the router's own update, so that both are rendered together.
      startTransition(() => setChecked(true))
    })
    return () => {
      cancelled = true
    }
    // Once, on mount: later navigation must not be pulled back to the walk.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [])

  return isChecked
}
