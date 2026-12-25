import { describe, expect, it } from 'vitest'
import { defaultStepRatio, dogStepsOf, stepRatioOf } from './dogSteps.ts'

describe('default step ratio (DOG-7)', () => {
  it.each([
    { breed: '말티즈', weightKg: 3, ratio: 3.2 },
    { breed: '닥스훈트', weightKg: 8, ratio: 3.3 },
    { breed: '프렌치 불도그', weightKg: 11, ratio: 2.5 },
    { breed: '프렌치불도그', weightKg: 11, ratio: 2.5 },
    { breed: '래브라도 리트리버', weightKg: 30, ratio: 1.5 },
  ])('is $ratio for a $weightKg kg $breed', ({ breed, weightKg, ratio }) => {
    expect(defaultStepRatio(breed, weightKg)).toBe(ratio)
  })

  it.each(['풍산개', 'constructor', undefined])('uses leg factor 1.0 for the unlisted breed %s', (breed) => {
    expect(defaultStepRatio(breed, 8)).toBe(2.3)
  })

  it('gives no ratio without a weight', () => {
    expect(defaultStepRatio('말티즈', undefined)).toBeNull()
  })
})

describe('ratio in force (DOG-8)', () => {
  const dog = { name: '뭉치', breed: '말티즈', weightKg: 3, dailyGoalKm: 2 }

  it('is the observed one when present, else the default', () => {
    expect(stepRatioOf({ ...dog, observedStepRatio: 2.4 })).toBe(2.4)
    expect(stepRatioOf(dog)).toBe(3.2)
  })

  it('holds for an observed ratio without a weight', () => {
    expect(stepRatioOf({ name: '뭉치', observedStepRatio: 2.4, dailyGoalKm: 2 })).toBe(2.4)
    expect(stepRatioOf({ name: '뭉치', dailyGoalKm: 2 })).toBeNull()
  })
})

describe("dog's steps (WALK-16)", () => {
  it.each([
    { ownerSteps: 1_000, ratio: 3.2, dogSteps: 3_200 },
    { ownerSteps: 3, ratio: 3.5, dogSteps: 11 },
    { ownerSteps: 7, ratio: 1.6, dogSteps: 11 },
    { ownerSteps: 0, ratio: 3.2, dogSteps: 0 },
  ])('are $dogSteps for $ownerSteps steps × $ratio', ({ ownerSteps, ratio, dogSteps }) => {
    expect(dogStepsOf(ownerSteps, ratio)).toBe(dogSteps)
  })

  it('are none without a ratio', () => {
    expect(dogStepsOf(1_000, null)).toBeNull()
  })
})
