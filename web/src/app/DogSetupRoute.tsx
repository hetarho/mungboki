import { Navigate, useNavigate } from 'react-router-dom'
import { DogSetupScreen } from '../features/dog/DogSetupScreen.tsx'
import { needsSetup, useSavedDog } from '../features/dog/useSavedDog.ts'
import { useDevices, useRepositories } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

export function DogSetupRoute() {
  const { dog } = useRepositories()
  const { resizePhoto, now } = useDevices()
  const navigate = useNavigate()
  const loaded = useSavedDog(dog)
  if (!loaded) return null
  if (!needsSetup(loaded)) return <Navigate to={ROUTE_PATHS.home} replace />
  return (
    <DogSetupScreen
      dogs={dog}
      resizePhoto={resizePhoto}
      currentYear={new Date(now()).getFullYear()}
      onSaved={() => void navigate(ROUTE_PATHS.home, { replace: true })}
    />
  )
}
