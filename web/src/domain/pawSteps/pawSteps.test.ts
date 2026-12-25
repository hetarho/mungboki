import { describe, expect, it } from 'vitest'
import { dogSizeOfBreed } from './dogSizeOfBreed.ts'
import { PAW_STEP_CONFIG } from './pawStepConfig.ts'
import { ownerSteps, pawStepRatio, pawSteps } from './pawSteps.ts'

describe('paw steps of a distance (MOTIVE-10)', () => {
  it.each([
    ['small', 10_000],
    ['medium', 6_250],
    ['large', 4_166],
  ] as const)('counts a kilometer of a %s dog as %i', (size, steps) => {
    expect(pawSteps(1_000, size)).toBe(steps)
    expect(pawSteps(0, size)).toBe(0)
  })

  it.each([
    ['small', 100.8, 1_008],
    ['small', 100.7999, 1_007],
    ['medium', 0.48, 3],
    ['medium', 0.4799, 2],
    ['large', 0.72, 3],
    ['large', 0.7199, 2],
    ['small', 0.1, 1],
    ['small', 0.09999995, 0],
    ['small', 999.99999995, 9_999],
  ] as const)('counts only finished steps of a %s dog over %d m', (size, meters, steps) => {
    expect(pawSteps(meters, size)).toBe(steps)
  })

  it.each([
    ['small', 10],
    ['medium', 16],
    ['large', 24],
  ] as const)('is exact on both sides of every step of a %s dog', (size, centimeters) => {
    const wrong = Array.from({ length: 20_000 }, (_, index) => index + 1).filter((steps) => {
      const meters = Number(((steps * centimeters) / 100).toFixed(2))
      return pawSteps(meters, size) !== steps || pawSteps(meters - 1e-9, size) !== steps - 1
    })
    expect(wrong).toEqual([])
  })
})

describe("the owner's steps beside the dog's (MOTIVE-10)", () => {
  it.each([
    [0, 0],
    [650, 1_000],
    [1_000, 1_538],
    [0.65, 1],
    [0.6499, 0],
    [1.95, 3],
    [1.9499, 2],
  ])('counts %d m as %i finished steps', (meters, steps) => {
    expect(ownerSteps(meters)).toBe(steps)
  })

  it('is exact on both sides of every step', () => {
    const wrong = Array.from({ length: 20_000 }, (_, index) => index + 1).filter((steps) => {
      const meters = Number(((steps * 65) / 100).toFixed(2))
      return ownerSteps(meters) !== steps || ownerSteps(meters - 1e-9) !== steps - 1
    })
    expect(wrong).toEqual([])
  })

  it.each([
    ['small', 6.5],
    ['medium', 4.1],
    ['large', 2.7],
  ] as const)('gives the ratio of a %s dog as %d', (size, ratio) => {
    expect(pawStepRatio(1_000, size)).toBe(ratio)
  })

  it('compares from 100 m on', () => {
    expect(pawStepRatio(100, 'small')).toBe(6.5)
    expect(pawStepRatio(99.99, 'small')).toBeUndefined()
  })
})

describe('size of a breed (MOTIVE-10)', () => {
  it.each([
    {
      size: 'small',
      breeds: [
        '말티즈', '푸들', '토이푸들', '포메라니안', '치와와', '시츄', '요크셔테리어', '비숑',
        '닥스훈트', '말티푸', '퍼그',
      ],
    },
    {
      size: 'medium',
      breeds: [
        '웰시코기', '비글', '시바', '프렌치불독', '스피츠', '코카스패니얼', '보더콜리', '진돗개',
      ],
    },
    {
      size: 'large',
      breeds: ['리트리버', '허스키', '사모예드', '셰퍼드', '말라뮤트', '스탠다드푸들'],
    },
  ])('knows the common $size breeds', ({ size, breeds }) => {
    expect(breeds.filter((breed) => dogSizeOfBreed(breed) !== size)).toEqual([])
    // An unknown breed is small too, so the table itself has to hold the name.
    const known: readonly string[] = Object.values(PAW_STEP_CONFIG.breedKeywords).flat()
    expect(breeds.filter((breed) => !known.includes(breed))).toEqual([])
  })

  it.each([
    ['말티즈', 'small'],
    ['미니어처 푸들', 'small'],
    ['비숑 프리제', 'small'],
    ['웰시 코기', 'medium'],
    ['진돗개', 'medium'],
    ['골든 리트리버', 'large'],
    [' 스탠다드  푸들 ', 'large'],
    ['Standard Poodle', 'large'],
    ['toy POODLE', 'small'],
  ])('takes %s for %s', (breed, size) => {
    expect(dogSizeOfBreed(breed)).toBe(size)
  })

  it.each(['우리집 강아지', '', '  ', undefined])('counts %o as small', (breed) => {
    expect(dogSizeOfBreed(breed)).toBe('small')
  })
})
