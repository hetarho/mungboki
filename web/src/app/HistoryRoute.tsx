import { useNavigate } from 'react-router-dom'
import { HistoryScreen } from '../features/history/HistoryScreen.tsx'
import { useRepositories } from './composition.ts'
import { ROUTE_PATHS, walkDetailPath } from './routePaths.ts'

export function HistoryRoute() {
  const { walks, dog } = useRepositories()
  const navigate = useNavigate()
  return (
    <HistoryScreen
      walks={walks}
      dog={dog}
      walkHref={walkDetailPath}
      onStartWalk={() => void navigate(ROUTE_PATHS.walking)}
    />
  )
}
