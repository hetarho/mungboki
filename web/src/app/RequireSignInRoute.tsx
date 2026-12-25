import { Navigate, Outlet } from 'react-router-dom'
import { ROUTE_PATHS } from './routePaths.ts'
import { useSignIn } from './signInContext.ts'
import { useOfferUnfinishedWalk } from './useOfferUnfinishedWalk.ts'

/** Opens the login page instead of any other screen while signed out (AUTH-2). */
export function RequireSignInRoute() {
  const { signedIn } = useSignIn()
  return signedIn ? <SignedIn /> : <Navigate to={ROUTE_PATHS.login} replace />
}

/** Mounted on login or on opening signed in, so an unfinished walk is offered once then. */
function SignedIn() {
  return useOfferUnfinishedWalk() ? <Outlet /> : null
}
