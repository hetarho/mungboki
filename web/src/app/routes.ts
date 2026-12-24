import type { RouteObject } from 'react-router-dom'
import { DogSetupRoute } from './DogSetupRoute.tsx'
import { HistoryRoute } from './HistoryRoute.tsx'
import { MyDogRoute } from './MyDogRoute.tsx'
import { HomePlaceholder } from './placeholders/placeholders.tsx'
import { RequireDogRoute } from './RequireDogRoute.tsx'
import { ROUTE_PATHS } from './routePaths.ts'
import { TabLayout } from './TabLayout.tsx'
import { WalkDetailRoute } from './WalkDetailRoute.tsx'
import { WalkingRoute } from './WalkingRoute.tsx'
import { WalkResultRoute } from './WalkResultRoute.tsx'

export const appRoutes: RouteObject[] = [
  // Walking and its result stay reachable, so that an unfinished walk is never held back.
  {
    Component: RequireDogRoute,
    children: [
      {
        Component: TabLayout,
        children: [
          { path: ROUTE_PATHS.home, Component: HomePlaceholder },
          { path: ROUTE_PATHS.history, Component: HistoryRoute },
          { path: ROUTE_PATHS.walkDetail, Component: WalkDetailRoute },
          { path: ROUTE_PATHS.dog, Component: MyDogRoute },
        ],
      },
    ],
  },
  { path: ROUTE_PATHS.walking, Component: WalkingRoute },
  { path: ROUTE_PATHS.walkResult, Component: WalkResultRoute },
  { path: ROUTE_PATHS.dogSetup, Component: DogSetupRoute },
]
