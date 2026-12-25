import { describe, expect, it } from 'vitest'
import { GREETINGS, nameAsSubject } from './greetings.ts'
import { selectGreeting } from './selectGreeting.ts'
import { koreaOffset, koreaTime, walkOn } from './walkFixture.ts'

const dog = { name: '콩이', goalMeters: 2_000 }
const keyAt = (now: number, walks: ReturnType<typeof walkOn>[]) =>
  selectGreeting(walks, dog, now, koreaOffset).key

describe('greeting selection (MOTIVE-6)', () => {
  it('returns the key with the dog name', () => {
    expect(selectGreeting([], dog, koreaTime(24, 9), koreaOffset)).toEqual({
      key: 'firstWalk',
      dogName: '콩이',
    })
  })

  it("puts today's progress before the time of day", () => {
    expect(keyAt(koreaTime(24, 23), [walkOn(24, 2_000)])).toBe('goalMet')
    expect(keyAt(koreaTime(24, 23), [walkOn(24, 300)])).toBe('stamped')
  })

  it('follows the time of day, with and without a running streak', () => {
    const lapsed = [walkOn(20)]
    const running = [walkOn(23)]
    const hours = [5, 12, 18]
    expect(hours.map((hour) => keyAt(koreaTime(24, hour), lapsed))).toEqual([
      'morning',
      'afternoon',
      'evening',
    ])
    expect(hours.map((hour) => keyAt(koreaTime(24, hour), running))).toEqual([
      'morningStreak',
      'afternoonStreak',
      'eveningStreak',
    ])
  })

  it('leaves the streak unmentioned at night', () => {
    expect(keyAt(koreaTime(24, 22), [walkOn(23)])).toBe('night')
    expect(keyAt(koreaTime(24, 4), [walkOn(23)])).toBe('night')
  })
})

describe('greeting texts (MOTIVE-1, DESIGN-4)', () => {
  const scolding = /안 |않|못|잊|놓치|끊|깨지|실패|아직|게으|해야|하세요|해라|[?!]{2}/

  it.each(Object.entries(GREETINGS))('%s names the dog and never scolds', (_key, text) => {
    expect(text('콩이')).toContain('콩이랑')
    expect(text('콩이')).not.toMatch(scolding)
    expect(text('콩이')).toMatch(/요[.!?]$/)
  })

  it('joins the name by its final sound', () => {
    expect(GREETINGS.firstWalk('몽')).toContain('몽이랑')
    expect(GREETINGS.firstWalk('보리')).toContain('보리랑')
    expect(GREETINGS.firstWalk('Coco')).toContain('Coco랑')
  })
})

describe('dog name as the subject', () => {
  it.each([
    ['콩이', '콩이가'],
    ['콩', '콩이'],
    ['Max', 'Max가'],
  ])('turns %s into %s', (name, subject) => {
    expect(nameAsSubject(name)).toBe(subject)
  })
})
