const FIRST_HANGUL_SYLLABLE = 0xac00
const LAST_HANGUL_SYLLABLE = 0xd7a3
/** Syllables come in blocks of this size per final consonant; the first of each block has none. */
const FINAL_CONSONANT_COUNT = 28

function endsInConsonant(name: string): boolean {
  const last = name.charCodeAt(name.length - 1)
  return (
    last >= FIRST_HANGUL_SYLLABLE &&
    last <= LAST_HANGUL_SYLLABLE &&
    (last - FIRST_HANGUL_SYLLABLE) % FINAL_CONSONANT_COUNT !== 0
  )
}

/** The name with "랑" (with), or "이랑" after a final consonant. */
export function withName(name: string): string {
  return `${name}${endsInConsonant(name) ? '이랑' : '랑'}`
}

/** The name as the subject of a sentence: with "가", or "이" after a final consonant. */
export function nameAsSubject(name: string): string {
  return `${name}${endsInConsonant(name) ? '이' : '가'}`
}

/** One line for each moment (MOTIVE-6). It invites and never scolds (MOTIVE-1, DESIGN-4). */
export const GREETINGS = {
  goalMet: (name: string) => `${withName(name)} 오늘 목표를 다 걸었어요. 정말 멋져요!`,
  stamped: (name: string) => `${withName(name)} 걸어서 오늘 도장을 받았어요. 좋은 하루예요!`,
  night: (name: string) => `오늘도 수고했어요. 푹 쉬고 ${withName(name)} 또 걸어요.`,
  firstWalk: (name: string) => `${withName(name)} 첫 산책, 가볍게 시작해 볼까요?`,
  morning: (name: string) => `좋은 아침이에요. ${withName(name)} 한 바퀴 돌까요?`,
  afternoon: (name: string) => `좋은 오후예요. ${withName(name)} 바람 쐬러 갈까요?`,
  evening: (name: string) => `편안한 저녁이에요. ${withName(name)} 동네 한 바퀴 어때요?`,
  morningStreak: (name: string) => `${withName(name)} 잘 걷고 있어요. 상쾌한 아침 산책 어때요?`,
  afternoonStreak: (name: string) => `${withName(name)} 잘 걷고 있어요. 오후에도 함께 나가 볼까요?`,
  eveningStreak: (name: string) => `${withName(name)} 잘 걷고 있어요. 저녁 바람 맞으러 갈까요?`,
} as const

export type GreetingKey = keyof typeof GREETINGS
