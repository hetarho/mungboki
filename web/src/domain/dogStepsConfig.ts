/** The listed breed for a mixed or unknown one (DOG-6). */
const MIXED_BREED = '믹스견'

export const DOG_STEPS_CONFIG = {
  mixedBreed: MIXED_BREED,
  /** How far one step takes the owner (DOG-7). Every number here is a starting value, not measured. */
  ownerStrideMeters: 0.7,
  /** A dog step is this × the cube root of the weight in kg × the leg factor of the breed. */
  stepLengthFactorMeters: 0.15,
  /** Leg factor per breed. Every breed here is one the form lists (DOG-6). */
  breedLegFactors: {
    말티즈: 1,
    포메라니안: 1,
    치와와: 1,
    요크셔테리어: 1,
    '비숑 프리제': 1,
    '토이 푸들': 1,
    '미니어처 슈나우저': 1,
    스피츠: 1,
    비글: 1,
    시바견: 1,
    '코커 스패니얼': 1,
    '골든 리트리버': 1,
    '래브라도 리트리버': 1,
    [MIXED_BREED]: 1,
    닥스훈트: 0.7,
    '웰시 코기': 0.7,
    시추: 0.85,
    페키니즈: 0.85,
    퍼그: 0.85,
    '프렌치 불도그': 0.85,
    진돗개: 1.1,
    '보더 콜리': 1.1,
    사모예드: 1.1,
    '시베리안 허스키': 1.1,
    '스탠더드 푸들': 1.1,
    '이탈리안 그레이하운드': 1.2,
  },
  unlistedLegFactor: 1,
  /** What the form accepts, each with at most one decimal (DOG-6, DOG-8). */
  weightMinKg: 0.5,
  weightMaxKg: 100,
  observedRatioMin: 0.5,
  observedRatioMax: 10,
} as const
