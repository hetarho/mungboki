import type { LastWeek } from './lastWeekLetter.ts'
import { WEEKDAYS } from './localDay.ts'

/**
 * Last week's facts in the dog's own words (MOTIVE-13, DESIGN-4). A bare zero would read as a
 * reproach, so a week without a stamp is glad about the walks in the same breath (MOTIVE-1).
 */
export function letterBody(
  { walkCount, stampCount, longestWeekday }: LastWeek,
  distanceKm: string,
): string {
  const times = walkCount === 1 ? '한 번' : `${walkCount}번`
  const stamps = stampCount > 0 ? `도장은 ${stampCount}개 받았고` : '도장은 0개여도 같이 걸어서 정말 좋았고'
  return `지난주에 우리 ${times} 나가서 ${distanceKm} km를 걸었어요. ${stamps}, 제일 멀리 간 날은 ${WEEKDAYS[longestWeekday]}요일이에요.`
}

/** The glad line that ends the letter. */
export const LETTER_CLOSINGS = {
  everyDay: '매일매일 같이 나간, 꿈같은 한 주였어요.',
  more: '그 전 주보다 더 많이 걸었어요. 점점 더 신나요!',
  invite: '이번 주에도 같이 걸어요.',
} as const

export type LetterClosingKey = keyof typeof LETTER_CLOSINGS
