import { useSearchParams } from 'react-router-dom'
import { WalkDetailScreen } from '../features/history/WalkDetailScreen.tsx'
import { useRepositories } from './composition.ts'
import { ROUTE_PATHS, WALK_ID_PARAM } from './routePaths.ts'

export function WalkDetailRoute() {
  const { walks } = useRepositories()
  const [search] = useSearchParams()
  return (
    <WalkDetailScreen
      walkId={search.get(WALK_ID_PARAM)}
      walks={walks}
      listHref={ROUTE_PATHS.history}
    />
  )
}
