import type { RouteObject } from 'react-router-dom'
import {
  DogPlaceholder,
  DogSetupPlaceholder,
  HomePlaceholder,
} from './placeholders/placeholders.tsx'
import { HistoryRoute } from './HistoryRoute.tsx'
import { ROUTE_PATHS } from './routePaths.ts'
import { TabLayout } from './TabLayout.tsx'
import { WalkDetailRoute } from './WalkDetailRoute.tsx'
import { WalkingRoute } from './WalkingRoute.tsx'
import { WalkResultRoute } from './WalkResultRoute.tsx'

export const appRoutes: RouteObject[] = [
  {
    Component: TabLayout,
    children: [
      { path: ROUTE_PATHS.home, Component: HomePlaceholder },
      { path: ROUTE_PATHS.history, Component: HistoryRoute },
      { path: ROUTE_PATHS.walkDetail, Component: WalkDetailRoute },
      { path: ROUTE_PATHS.dog, Component: DogPlaceholder },
    ],
  },
  { path: ROUTE_PATHS.walking, Component: WalkingRoute },
  { path: ROUTE_PATHS.walkResult, Component: WalkResultRoute },
  { path: ROUTE_PATHS.dogSetup, Component: DogSetupPlaceholder },
]
