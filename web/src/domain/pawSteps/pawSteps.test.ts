import { describe, expect, it } from 'vitest'
import { dogSizeOfBreed } from './dogSizeOfBreed.ts'
import { pawSteps } from './pawSteps.ts'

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
  ] as const)('counts only finished steps of a %s dog over %d m', (size, meters, steps) => {
    expect(pawSteps(meters, size)).toBe(steps)
  })
})

describe('size of a breed (MOTIVE-10)', () => {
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
