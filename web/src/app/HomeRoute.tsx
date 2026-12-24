import { useNavigate } from 'react-router-dom'
import { HomeScreen } from '../features/home/HomeScreen.tsx'
import { useDevices, useRepositories } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

export function HomeRoute() {
  const { walks, dog } = useRepositories()
  const { now, timezoneOffsetAt } = useDevices()
  const navigate = useNavigate()
  return (
    <HomeScreen
      walks={walks}
      dog={dog}
      now={now}
      timezoneOffsetAt={timezoneOffsetAt}
      onStartWalk={() => void navigate(ROUTE_PATHS.walking)}
    />
  )
}
