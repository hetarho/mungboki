export type DogSize = 'small' | 'medium' | 'large'

/** Every number and breed the paw-step estimate rests on (MOTIVE-10). */
export const PAW_STEP_CONFIG = {
  /** Distance from one paw landing to the next. Starting estimates. */
  metersPerStep: { small: 0.1, medium: 0.16, large: 0.24 } satisfies Record<DogSize, number>,
  /**
   * Share of a step that may be missing from a finished one. It only absorbs floating-point error,
   * such as 100.8 / 0.1 falling just below 1008.
   */
  roundingTolerance: 1e-6,
  /** 만보: a day with this many paw steps is celebrated. */
  celebratedSteps: 10_000,
  /** What an unknown or empty breed counts as. */
  defaultSize: 'small',
  /** Breed keywords, written without spaces and in lower case. */
  breedKeywords: {
    small: [
      '말티즈', '몰티즈', '말티푸', '푸들', '토이푸들', '미니어처푸들', '포메라니안', '치와와',
      '시츄', '시추', '요크셔테리어', '요키', '비숑', '닥스훈트', '퍼그',
      'maltese', 'maltipoo', 'poodle', 'pomeranian', 'chihuahua', 'shihtzu', 'yorkshireterrier',
      'bichon', 'dachshund', 'pug',
    ],
    medium: [
      '웰시코기', '코기', '비글', '시바', '프렌치불독', '프렌치불도그', '스피츠', '코카스패니얼',
      '보더콜리', '진돗개', '진도견', '진도믹스',
      'corgi', 'beagle', 'shiba', 'frenchbulldog', 'spitz', 'cockerspaniel', 'bordercollie', 'jindo',
    ],
    large: [
      '리트리버', '레트리버', '허스키', '사모예드', '셰퍼드', '셰퍼트', '말라뮤트',
      '스탠다드푸들', '스탠더드푸들',
      'retriever', 'husky', 'samoyed', 'shepherd', 'malamute', 'standardpoodle',
    ],
  } satisfies Record<DogSize, readonly string[]>,
} as const
