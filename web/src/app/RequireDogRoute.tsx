import { Navigate, Outlet } from 'react-router-dom'
import { needsSetup, useSavedDog } from '../features/dog/useSavedDog.ts'
import { useRepositories } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

/** Opens dog setup first while no dog is saved (DESIGN-6). */
export function RequireDogRoute() {
  const { dog } = useRepositories()
  const loaded = useSavedDog(dog)
  if (!loaded) return null
  return needsSetup(loaded) ? <Navigate to={ROUTE_PATHS.dogSetup} replace /> : <Outlet />
}
