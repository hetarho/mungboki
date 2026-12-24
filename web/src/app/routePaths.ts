export const ROUTE_PATHS = {
  home: '/',
  history: '/history',
  dog: '/dog',
  walking: '/walk',
  walkResult: '/walk/result',
  dogSetup: '/setup',
} as const

/** The result screen of one walk. */
export function walkResultPath(walkId: string): string {
  return `${ROUTE_PATHS.walkResult}?walk=${encodeURIComponent(walkId)}`
}
