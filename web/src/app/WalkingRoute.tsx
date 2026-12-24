import { useNavigate } from 'react-router-dom'
import { WalkingScreen } from '../features/walk/WalkingScreen.tsx'
import { useDevices, useRepositories } from './composition.ts'
import { ROUTE_PATHS, walkResultPath } from './routePaths.ts'

export function WalkingRoute() {
  const repositories = useRepositories()
  const devices = useDevices()
  const navigate = useNavigate()
  return (
    <WalkingScreen
      {...repositories}
      {...devices}
      onFinished={(walkId) => void navigate(walkResultPath(walkId), { replace: true })}
      onLeave={() => void navigate(ROUTE_PATHS.home)}
    />
  )
}
