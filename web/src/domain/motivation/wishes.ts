import { MOTIVE_CONFIG } from './motivationConfig.ts'

const togetherMinutes = MOTIVE_CONFIG.wishTogetherMinutes
const singleMinutes = MOTIVE_CONFIG.wishSingleWalkMinutes
const distanceKm = MOTIVE_CONFIG.wishDistanceMeters / 1000

/**
 * What the dog says, in its own words, before and after a wish is granted (MOTIVE-12).
 * It asks for something small and never scolds (MOTIVE-1, DESIGN-4).
 */
export const WISHES = {
  justOut: {
    ask: '오늘은 같이 나가기만 해도 좋아요.',
    granted: '같이 나가 줘서 고마워요. 오늘 소원을 이뤘어요!',
  },
  together15: {
    ask: `오늘은 ${togetherMinutes}분만 같이 걷고 싶어요.`,
    granted: `${togetherMinutes}분, 같이 걸어 줘서 소원을 이뤘어요!`,
  },
  halfKm: {
    ask: `오늘은 ${distanceKm} km만 같이 걸어요.`,
    granted: `${distanceKm} km를 같이 걸었어요. 오늘 소원을 이뤘어요!`,
  },
  single20: {
    ask: `오늘은 한 번에 ${singleMinutes}분 걷고 싶어요.`,
    granted: `한 번에 ${singleMinutes}분이나 걸었어요. 소원을 이뤘어요!`,
  },
  unhurried: {
    ask: '오늘은 천천히 걷고 싶어요.',
    granted: '천천히 걸어 줘서 소원을 이뤘어요. 참 좋았어요!',
  },
  bitMore: {
    ask: '어제보다 딱 한 걸음만 더 걷고 싶어요.',
    granted: '어제보다 더 걸었어요. 소원을 이뤘어요!',
  },
} as const

export type WishKey = keyof typeof WISHES
