import { useNavigate, useSearchParams } from 'react-router-dom'
import { WalkResultScreen } from '../features/walk/WalkResultScreen.tsx'
import { useDevices, useRepositories } from './composition.ts'
import { ROUTE_PATHS, WALK_ID_PARAM } from './routePaths.ts'

export function WalkResultRoute() {
  const { walks, dog } = useRepositories()
  const { now, timezoneOffsetAt } = useDevices()
  const [search] = useSearchParams()
  const navigate = useNavigate()
  return (
    <WalkResultScreen
      walkId={search.get(WALK_ID_PARAM)}
      walks={walks}
      dog={dog}
      now={now}
      timezoneOffsetAt={timezoneOffsetAt}
      onDone={() => void navigate(ROUTE_PATHS.home, { replace: true })}
    />
  )
}
