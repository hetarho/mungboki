import { describe, expect, it } from 'vitest'
import { isWishGranted, wishOfDay, type WishWalk } from './dogWish.ts'
import { SCOLDING } from './toneFixture.ts'
import { koreaOffset, koreaTime, walkOn } from './walkFixture.ts'
import { WISHES, type WishKey } from './wishes.ts'

const wishOn = (date: number, walks: ReturnType<typeof walkOn>[] = []) =>
  wishOfDay(walks, koreaTime(date), koreaOffset)

/** A walk on the 24th unless told otherwise. */
const walked = (distanceMeters: number, minutes: number, date = 24, hour = 12): WishWalk => ({
  ...walkOn(date, distanceMeters, hour),
  durationMs: minutes * 60_000,
})

describe("today's wish (MOTIVE-12)", () => {
  it('takes every wish in turn when each day has a walk', () => {
    const daily = Array.from({ length: 13 }, (_, index) => walkOn(10 + index))
    const wishes = Array.from({ length: 12 }, (_, index) => wishOn(11 + index, daily))
    expect(new Set(wishes.slice(0, 6))).toEqual(new Set(Object.keys(WISHES)))
    expect(wishes.slice(6)).toEqual(wishes.slice(0, 6))
  })

  it('asks for more than yesterday only after a day with a walk', () => {
    expect(wishOn(24, [walkOn(23)])).toBe('bitMore')
    expect(wishOn(24)).toBe('justOut')
    expect(wishOn(24, [walkOn(22), walkOn(24)])).toBe('justOut')
  })

  it.each([
    ['with', Array.from({ length: 31 }, (_, index) => walkOn(index + 1))],
    ['without', []],
  ])('differs between consecutive dates %s walks', (_, walks) => {
    for (let date = 2; date < 31; date += 1) {
      expect(wishOn(date + 1, walks)).not.toBe(wishOn(date, walks))
    }
  })

  it('stays the same all day and changes at local midnight', () => {
    const at = (date: number, hour: number, minute: number) =>
      wishOfDay([], koreaTime(date, hour, minute), koreaOffset)
    expect(at(23, 0, 0)).toBe('halfKm')
    expect(at(23, 23, 59)).toBe('halfKm')
    expect(at(24, 0, 0)).toBe('justOut')
    // 09:00 in Korea is midnight in UTC, which must not matter.
    expect(at(24, 8, 59)).toBe('justOut')
    expect(at(24, 9, 0)).toBe('justOut')
  })
})

describe('granting a wish (MOTIVE-12)', () => {
  const cases: [WishKey, string, WishWalk[], string, WishWalk[]][] = [
    [
      'justOut',
      'the stamp is earned',
      [walked(200, 3, 24, 9), walked(100, 2)],
      'the day is a meter short of it',
      [walked(299, 5)],
    ],
    [
      'together15',
      'the walks last 15 minutes in all',
      [walked(400, 8, 24, 9), walked(400, 7)],
      'they last a little less',
      [walked(400, 8, 24, 9), walked(400, 6.9), walked(900, 30, 23)],
    ],
    [
      'halfKm',
      'the walks add up to 0.5 km',
      [walked(200, 3, 24, 9), walked(300, 4)],
      'they are a meter short',
      [walked(200, 3, 24, 9), walked(299, 4), walked(900, 12, 23)],
    ],
    [
      'single20',
      'one walk lasts 20 minutes',
      [walked(800, 20)],
      'only two walks together do',
      [walked(800, 19.9, 24, 9), walked(800, 19.9)],
    ],
    [
      'unhurried',
      'a walk of 10 minutes is slower than 20 minutes per km',
      [walked(499, 10)],
      'a walk is just as fast as that, or too short',
      [walked(500, 10, 24, 9), walked(300, 9.9)],
    ],
    [
      'bitMore',
      'the day passes yesterday by a meter',
      [walked(400, 5, 23, 9), walked(300, 5, 23), walked(350, 5, 24, 9), walked(351, 5)],
      'the day only equals yesterday',
      [walked(700, 9, 23), walked(700, 9)],
    ],
  ]
  const granted = (wish: WishKey, walks: WishWalk[]) =>
    isWishGranted(wish, walks, koreaTime(24, 23), koreaOffset)

  it.each(cases)('%s: granted when %s, but not when %s', (wish, _when, enough, _unless, short) => {
    expect(granted(wish, enough)).toBe(true)
    expect(granted(wish, short)).toBe(false)
  })

  it('needs some distance for an unhurried walk, however little', () => {
    expect(granted('unhurried', [walked(3, 10)])).toBe(true)
    expect(granted('unhurried', [walked(0, 10)])).toBe(false)
  })
})

describe('wish texts (MOTIVE-1, MOTIVE-9, DESIGN-4)', () => {
  /** Words that would count or collect granted wishes. */
  const counting = /번째|개째|\d+개|\d+번|모두|모았|모으|연속/

  it.each(Object.entries(WISHES))('%s never scolds, looks back or counts', (_key, texts) => {
    for (const text of [texts.ask, texts.granted]) {
      expect(text).not.toMatch(SCOLDING)
      expect(text).not.toMatch(counting)
      expect(text).toMatch(/요[.!]$/)
    }
  })

  it('names the limits a wish is judged by', () => {
    expect(WISHES.together15.ask).toBe('오늘은 15분만 같이 걷고 싶어요.')
    expect(WISHES.halfKm.ask).toBe('오늘은 0.5 km만 같이 걸어요.')
    expect(WISHES.single20.ask).toBe('오늘은 한 번에 20분 걷고 싶어요.')
  })
})
