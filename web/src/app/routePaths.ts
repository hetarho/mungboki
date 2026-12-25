export const ROUTE_PATHS = {
  login: '/login',
  home: '/',
  history: '/history',
  walkDetail: '/history/walk',
  dog: '/dog',
  walking: '/walk',
  walkResult: '/walk/result',
  dogSetup: '/setup',
} as const

/** The query parameter that names one saved walk. */
export const WALK_ID_PARAM = 'walk'

function withWalk(path: string, walkId: string): string {
  return `${path}?${WALK_ID_PARAM}=${encodeURIComponent(walkId)}`
}

/** The result screen of one walk. */
export function walkResultPath(walkId: string): string {
  return withWalk(ROUTE_PATHS.walkResult, walkId)
}

/** One walk opened from History. */
export function walkDetailPath(walkId: string): string {
  return withWalk(ROUTE_PATHS.walkDetail, walkId)
}
