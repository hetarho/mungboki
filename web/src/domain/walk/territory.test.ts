import { describe, expect, it } from 'vitest'
import { EARTH_RADIUS_METERS, toRadians } from './distance.ts'
import { cellsOf, cellsToMeters, newCellsOf, territoryGain, territoryOf } from './territory.ts'
import type { TrackPoint } from './trackPoint.ts'

const METERS_PER_DEGREE = toRadians(1) * EARTH_RADIUS_METERS
/** The middle of a cell row near Seoul. */
const ROW_MIDDLE_LATITUDE = (167_100.5 * 25) / METERS_PER_DEGREE

function at(northMeters: number, eastMeters = 0): TrackPoint {
  const eastScale = METERS_PER_DEGREE * Math.cos(toRadians(ROW_MIDDLE_LATITUDE))
  const columns = Math.round((360 * eastScale) / 25)
  return {
    latitude: ROW_MIDDLE_LATITUDE + northMeters / METERS_PER_DEGREE,
    // The middle of a cell in the starting row.
    longitude:
      ((Math.floor((126.978 / 360) * columns) + 0.5) * 360) / columns + eastMeters / eastScale,
    accuracyMeters: 5,
    timestamp: 0,
  }
}

/** A walk straight north with a point every 50 m. */
function street(fromMeters: number, toMeters: number): TrackPoint[] {
  const steps = (toMeters - fromMeters) / 50
  return Array.from({ length: steps + 1 }, (_, step) => at(fromMeters + step * 50))
}

const saved = (...walks: ReturnType<typeof walk>[]) => ({ walks, unreadable: [] })
const walk = (startedAt: number, route: TrackPoint[]) => ({ startedAt, route })

describe('territory cells (WALK-14)', () => {
  it('gives one place the same cell whatever route it lies on', () => {
    const place = at(0)
    const [cell] = cellsOf([[place]])
    expect(cellsOf([[at(300, 40), at(900), place]])).toContain(cell)
    expect(cellsOf([[at(8, 8)]])).toEqual(new Set([cell]))
    expect(cellsOf([[at(0, 25)]])).not.toContain(cell)
    expect(cellsOf([[at(25)]])).not.toContain(cell)
  })

  it('counts only the ground no earlier route passed through', () => {
    const known = street(0, 500)
    expect(cellsOf([known]).size).toBe(21)
    expect(newCellsOf(known, [known])).toHaveLength(0)
    expect(newCellsOf(known.toReversed(), [known])).toHaveLength(0)
    expect(newCellsOf(street(5_000, 5_500), [known])).toHaveLength(21)
    expect(newCellsOf(street(250, 750), [known])).toHaveLength(10)
    expect(newCellsOf([], [known])).toHaveLength(0)
  })

  it('counts the cells between two points up to 60 m apart, and not beyond', () => {
    expect(cellsOf([[at(0), at(60)]]).size).toBe(3)
    expect(cellsOf([[at(0), at(61)]]).size).toBe(2)
    expect(cellsOf([[at(0), at(0, 59.9)]]).size).toBe(3)
    expect(cellsOf([[at(0), at(0, 61)]]).size).toBe(2)
  })

  it('leaves no hole along a slanted line', () => {
    const line = [at(0), at(40, 40)]
    const between = Array.from({ length: 41 }, (_, meters) => [at(meters, meters)])
    expect(cellsOf([line])).toEqual(cellsOf(between))
  })

  it.each([0, 52, -17])('takes the short way across the 180th meridian at latitude %d', (latitude) => {
    const on = (longitude: number, north = 0): TrackPoint => ({
      ...at(0),
      latitude: latitude + north,
      longitude,
    })
    const crossing = [on(179.9998), on(-179.9998, 0.0001)]
    const cells = cellsOf([crossing])
    expect(cells.size).toBeGreaterThanOrEqual(2)
    expect(cells.size).toBeLessThanOrEqual(4)
    for (const point of crossing) expect(cells).toContain([...cellsOf([[point]])][0])
    expect(newCellsOf(crossing, [crossing])).toHaveLength(0)
    expect(newCellsOf(crossing.toReversed(), [crossing])).toHaveLength(0)
    expect(cellsOf([[on(180)]])).toEqual(cellsOf([[on(-180)]]))
  })
})

describe('territory lengths (WALK-14)', () => {
  it('rounds cells times the cell size down to 10 m', () => {
    expect([0, 1, 2, 3, 41].map(cellsToMeters)).toEqual([0, 20, 50, 70, 1_020])
  })

  it('measures all routes together, and there is none before the first route', () => {
    const [north, south] = [street(250, 750), street(0, 500)]
    expect(territoryOf([{ route: north }, { route: [] }, { route: south }])).toEqual({
      routes: [north, south],
      meters: 770,
    })
    expect(territoryOf([])).toBeNull()
    expect(territoryOf([{ route: [] }])).toBeNull()
  })
})

describe('territory a walk added (WALK-14)', () => {
  it('compares a walk with the ones started before it only', () => {
    const first = walk(1, street(0, 500))
    const second = walk(2, street(250, 750))
    const walks = saved(second, first)
    expect(territoryGain(first, walks)).toEqual({ meters: 520, isStart: true })
    expect(territoryGain(second, walks)).toEqual({ meters: 250, isStart: false })
  })

  it('mentions two new cells but not one', () => {
    expect(territoryGain(walk(1, [at(0)]), saved())).toBeNull()
    expect(territoryGain(walk(1, [at(0), at(25)]), saved())).toEqual({ meters: 50, isStart: true })
  })
})
