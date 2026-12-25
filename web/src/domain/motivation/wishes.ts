import { MOTIVE_CONFIG } from './motivationConfig.ts'

export type WishKey = 'justOut' | 'together15' | 'halfKm' | 'single20' | 'unhurried'

/** The lines of one wish. A distance wish names its distance, which depends on the daily goal. */
type WishLines = Record<'ask' | 'granted', (distanceKm: number) => string>

const togetherMinutes = MOTIVE_CONFIG.wishTogetherMinutes
const singleMinutes = MOTIVE_CONFIG.wishSingleWalkMinutes

/**
 * What the dog says, in its own words, before and after a wish is granted (MOTIVE-12).
 * It asks for something small and never scolds (MOTIVE-1, DESIGN-4).
 */
export const WISHES: Record<WishKey, WishLines> = {
  justOut: {
    ask: () => '오늘은 같이 나가기만 해도 좋아요.',
    granted: () => '같이 나가 줘서 고마워요. 오늘 소원을 이뤘어요!',
  },
  together15: {
    ask: () => `오늘은 ${togetherMinutes}분만 같이 걷고 싶어요.`,
    granted: () => `${togetherMinutes}분, 같이 걸어 줘서 소원을 이뤘어요!`,
  },
  halfKm: {
    ask: (distanceKm) => `오늘은 ${distanceKm} km만 같이 걸어요.`,
    granted: (distanceKm) => `${distanceKm} km를 같이 걸었어요. 오늘 소원을 이뤘어요!`,
  },
  single20: {
    ask: () => `오늘은 한 번에 ${singleMinutes}분 걷고 싶어요.`,
    granted: () => `한 번에 ${singleMinutes}분이나 걸었어요. 소원을 이뤘어요!`,
  },
  unhurried: {
    ask: () => '오늘은 천천히 걷고 싶어요.',
    granted: () => '천천히 걸어 줘서 소원을 이뤘어요. 참 좋았어요!',
  },
}

/** What the distance wish asks for: never more than the daily goal (MOTIVE-12). */
export function wishDistanceMeters(goalMeters: number): number {
  return Math.min(MOTIVE_CONFIG.wishDistanceMeters, goalMeters)
}

export function wishLine(wish: WishKey, line: keyof WishLines, goalMeters: number): string {
  return WISHES[wish][line](wishDistanceMeters(goalMeters) / 1000)
}
