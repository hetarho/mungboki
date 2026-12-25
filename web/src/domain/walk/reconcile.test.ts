import { describe, expect, it } from 'vitest'
import { reconcile, type Reconciled } from './reconcile.ts'
import type { TrackPoint } from './trackPoint.ts'
import { pointAt } from './trackPointFixture.ts'

const walked = (seconds: number, distanceMeters: number, ...route: TrackPoint[]) => ({
  startedAt: 0,
  durationMs: seconds * 1000,
  distanceMeters,
  route,
})

// The copy was left at 51 m and 10 s; the record went on to 66 m at 14 s and was finished at 15 s.
const shared = [pointAt(0, 0), pointAt(51, 10)]
const recordEnd = pointAt(66, 14)
const record = walked(15, 66, ...shared, recordEnd)
const later = [pointAt(500, 600), pointAt(510, 603)]
const copy = walked(13, 61, ...shared, ...later)

function joined(outcome: Reconciled) {
  if (outcome.kind !== 'joined') throw new Error(`not joined: ${outcome.kind}`)
  return outcome
}

describe('joining a record and a copy that each hold their own route (WALK-8)', () => {
  it.each([
    ['briefly', copy, 76, 15],
    [
      'at length',
      walked(30, 153, ...shared, pointAt(500, 600), pointAt(551, 610), pointAt(602, 620)),
      168,
      30,
    ],
  ])('counts the shared part once when the copy was walked on %s', (_, longer, meters, seconds) => {
    const both = joined(reconcile(record, longer))
    expect(both.route).toEqual([...record.route, ...longer.route.slice(2)])
    expect(both.distanceMeters).toBeCloseTo(meters, 0)
    expect(both.durationMs).toBe(seconds * 1000)
  })

  it('leaves out time that the copy may hold already', () => {
    // Stood from 10 s to 72 s. The copy was saved somewhere before 75 s and walked on.
    const stoodStill = walked(75, 66, ...shared, pointAt(66, 72))
    const both = joined(reconcile(stoodStill, walked(73, 61, ...shared, ...later)))
    expect(both.durationMs).toBe(75_000)
  })

  it('counts no second twice when a position arrived long after it was measured', () => {
    // The point measured at 14 s arrived at 31 s. The copy was saved at 30 s and walked on for 3 s,
    // so 17 of the record's 32 s after that measurement are in the copy too.
    const both = joined(reconcile({ ...record, durationMs: 32_000 }, { ...copy, durationMs: 33_000 }))
    expect(both.durationMs).toBe(33_000)
  })

  it('never ends up with less time than the longer of the two', () => {
    const both = joined(reconcile(record, walked(11, 61, ...shared, ...later)))
    expect(both.durationMs).toBe(record.durationMs)
  })

  it('joins although the copy paused in its own part', () => {
    const paused = walked(16, 71, ...shared, ...later, pointAt(700, 900), pointAt(710, 903))
    expect(joined(reconcile(record, paused)).distanceMeters).toBeCloseTo(86, 0)
  })

  it('changes nothing when the outcome meets the same copy again', () => {
    const both = { ...record, ...joined(reconcile(record, copy)) }
    expect(reconcile(both, copy)).toEqual({ kind: 'record' })
    expect(reconcile(both, both)).toEqual({ kind: 'record' })
  })
})

describe('one holding the whole route of the other (WALK-8)', () => {
  it('keeps the record as it is when the copy only lags behind', () => {
    expect(reconcile(record, walked(10, 51, ...shared))).toEqual({ kind: 'record' })
    expect(reconcile(record, walked(5, 0))).toEqual({ kind: 'record' })
  })

  it.each([
    ['more', 30, 30],
    ['less', 12, 15],
  ])('takes a copy with more route and %s time, with the longer time', (_, seconds, expected) => {
    const further = walked(seconds, 76, ...record.route, ...later)
    const { route, distanceMeters } = further
    expect(reconcile(record, further)).toEqual({
      kind: 'joined',
      route,
      distanceMeters,
      durationMs: expected * 1000,
    })
  })

  it('takes the longer time over the same route', () => {
    const { route, distanceMeters } = record
    expect(reconcile(record, { ...record, durationMs: 20_000 })).toEqual({
      kind: 'joined',
      route,
      distanceMeters,
      durationMs: 20_000,
    })
  })
})

describe('asking when the shared part is uncertain (WALK-8)', () => {
  it.each([
    [
      'the record paused and moved on',
      walked(15, 66, pointAt(0, 0), pointAt(30, 4), pointAt(130, 60), pointAt(151, 65), pointAt(166, 69)),
      walked(13, 61, pointAt(0, 0), pointAt(30, 4), pointAt(130, 60), pointAt(151, 65), ...later),
    ],
    ['the record paused in one place', walked(9, 66, ...shared, recordEnd), copy],
    [
      // Standing afterwards made up for the time of the pause.
      'the record paused close to where it went on',
      walked(80, 65.5, ...shared, pointAt(51.5, 30), pointAt(66, 34)),
      copy,
    ],
    [
      'the record jumped',
      walked(15, 15, pointAt(0, 0), pointAt(300, 10), pointAt(315, 14)),
      walked(13, 10, pointAt(0, 0), pointAt(300, 10), ...later),
    ],
    ['the copy holds nothing of the beginning', record, walked(20, 10, ...later)],
    ['the beginnings differ', record, walked(13, 60, pointAt(1, 0), pointAt(51, 10), ...later)],
    [
      'they meet again after going apart',
      walked(15, 66, ...shared, pointAt(56, 12), recordEnd),
      walked(20, 76, ...shared, pointAt(58, 13), recordEnd, ...later),
    ],
    [
      'the part of the copy is not later',
      record,
      walked(20, 71, ...shared, pointAt(61, 13), pointAt(71, 16)),
    ],
  ])('asks when %s', (_, uncertain, other) => {
    expect(reconcile(uncertain, other).kind).toBe('choice')
  })

  it('tells how much route only each holds, without the way between leaving and returning', () => {
    const outcome = reconcile({ ...record, durationMs: 9_000 }, copy)
    if (outcome.kind !== 'choice') throw new Error(`not a choice: ${outcome.kind}`)
    expect(outcome.onlyInRecordMeters).toBeCloseTo(15, 0)
    expect(outcome.onlyInCopyMeters).toBeCloseTo(10, 0)
  })
})
