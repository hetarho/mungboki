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

  it('leaves out a step that is not finished', () => {
    expect(pawSteps(0.47, 'large')).toBe(1)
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
