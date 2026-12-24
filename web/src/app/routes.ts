import type { RouteObject } from 'react-router-dom'
import {
  DogPlaceholder,
  DogSetupPlaceholder,
  HistoryPlaceholder,
  HomePlaceholder,
  WalkResultPlaceholder,
} from './placeholders/placeholders.tsx'
import { ROUTE_PATHS } from './routePaths.ts'
import { TabLayout } from './TabLayout.tsx'
import { WalkingRoute } from './WalkingRoute.tsx'

export const appRoutes: RouteObject[] = [
  {
    Component: TabLayout,
    children: [
      { path: ROUTE_PATHS.home, Component: HomePlaceholder },
      { path: ROUTE_PATHS.history, Component: HistoryPlaceholder },
      { path: ROUTE_PATHS.dog, Component: DogPlaceholder },
    ],
  },
  { path: ROUTE_PATHS.walking, Component: WalkingRoute },
  { path: ROUTE_PATHS.walkResult, Component: WalkResultPlaceholder },
  { path: ROUTE_PATHS.dogSetup, Component: DogSetupPlaceholder },
]
