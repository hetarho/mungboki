import { useSearchParams } from 'react-router-dom'
import { WalkDetailScreen } from '../features/history/WalkDetailScreen.tsx'
import { useDevices, useRepositories } from './composition.ts'
import { ROUTE_PATHS, WALK_ID_PARAM } from './routePaths.ts'

export function WalkDetailRoute() {
  const { walks, dog } = useRepositories()
  const { timezoneOffsetAt } = useDevices()
  const [search] = useSearchParams()
  return (
    <WalkDetailScreen
      walkId={search.get(WALK_ID_PARAM)}
      walks={walks}
      dog={dog}
      timezoneOffsetAt={timezoneOffsetAt}
      listHref={ROUTE_PATHS.history}
    />
  )
}
