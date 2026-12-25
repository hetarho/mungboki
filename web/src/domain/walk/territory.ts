import { distanceMeters, EARTH_RADIUS_METERS, toRadians, type Coordinates } from './distance.ts'
import { longitudeNear } from './longitude.ts'
import type { TrackPoint } from './trackPoint.ts'
import type { Walk, WalkList } from './walk.ts'
import { WALK_CONFIG } from './walkConfig.ts'

type Route = readonly TrackPoint[]

/** All saved routes together, and roughly how much ground they cover. */
export type Territory = {
  /** Routes with at least one point, in the order of the walks. */
  routes: [Route, ...Route[]]
  meters: number
}

/** New ground one walk added. `isStart` when no walk came before it. */
export type TerritoryGain = { meters: number; isStart: boolean }

const METERS_PER_LATITUDE_DEGREE = toRadians(1) * EARTH_RADIUS_METERS
const ROW_DEGREES = WALK_CONFIG.territoryCellMeters / METERS_PER_LATITUDE_DEGREE

// Cells lie in rows counted from the equator. Every row is divided into a whole number of columns
// around the earth, as wide as the latitude of the row's middle allows. So a place has one cell
// on every walk, and the columns close at the 180th meridian.
function rowOf(latitude: number): number {
  return Math.floor(latitude / ROW_DEGREES)
}

function columnsIn(row: number): number {
  const rowScale = Math.cos(toRadians((row + 0.5) * ROW_DEGREES))
  return Math.max(1, Math.round((360 * rowScale) / ROW_DEGREES))
}

/** Adds every cell the straight line passes through, both ends included. */
function addLine(cells: Set<string>, from: Coordinates, to: Coordinates): void {
  const [south, north] = from.latitude <= to.latitude ? [from, to] : [to, from]
  const firstRow = rowOf(south.latitude)
  const lastRow = rowOf(north.latitude)
  const northLongitude = longitudeNear(south.longitude, north.longitude)
  const longitudeAtEdge = (row: number) =>
    south.longitude +
    ((northLongitude - south.longitude) * (row * ROW_DEGREES - south.latitude)) /
      (north.latitude - south.latitude)

  for (let row = firstRow; row <= lastRow; row++) {
    const columns = columnsIn(row)
    const columnAt = (longitude: number) => Math.floor((longitude / 360) * columns)
    const enters = columnAt(row === firstRow ? south.longitude : longitudeAtEdge(row))
    const leaves = columnAt(row === lastRow ? northLongitude : longitudeAtEdge(row + 1))
    const lastColumn = Math.max(enters, leaves)
    for (let column = Math.min(enters, leaves); column <= lastColumn; column++) {
      // Columns west of the prime meridian or past the 180th wrap into the range from 0.
      cells.add(`${row}:${((column % columns) + columns) % columns}`)
    }
  }
}

/** The ground cells the routes pass through. */
export function cellsOf(routes: readonly Route[]): Set<string> {
  const cells = new Set<string>()
  for (const route of routes) {
    route.forEach((point, index) => {
      const previous = route[index - 1] ?? point
      const isNear = distanceMeters(previous, point) <= WALK_CONFIG.territoryLineMaxMeters
      addLine(cells, isNear ? previous : point, point)
    })
  }
  return cells
}

/** The cells of `route` that none of the `earlier` routes passes through. */
export function newCellsOf(route: Route, earlier: readonly Route[]): string[] {
  const known = cellsOf(earlier)
  return [...cellsOf([route])].filter((cell) => !known.has(cell))
}

export function cellsToMeters(cellCount: number): number {
  const { territoryCellMeters, territoryRoundingMeters } = WALK_CONFIG
  const meters = cellCount * territoryCellMeters
  return Math.floor(meters / territoryRoundingMeters) * territoryRoundingMeters
}

/** `null` before the first route. */
export function territoryOf(walks: readonly Pick<Walk, 'route'>[]): Territory | null {
  const [first, ...others] = walks.map(({ route }) => route).filter((route) => route.length > 0)
  if (!first) return null
  const routes: Territory['routes'] = [first, ...others]
  return { routes, meters: cellsToMeters(cellsOf(routes).size) }
}

/**
 * What `walk` added to the walks started before it. `null` when it is too little to mention, or
 * when a saved walk cannot be read: that one may have covered the same ground already.
 */
export function territoryGain(
  walk: Pick<Walk, 'startedAt' | 'route'>,
  saved: {
    walks: readonly Pick<Walk, 'startedAt' | 'route'>[]
    unreadable: WalkList['unreadable']
  },
): TerritoryGain | null {
  if (saved.unreadable.length > 0) return null
  const earlier = saved.walks.filter(({ startedAt }) => startedAt < walk.startedAt)
  const added = newCellsOf(
    walk.route,
    earlier.map(({ route }) => route),
  )
  const meters = cellsToMeters(added.length)
  if (meters < WALK_CONFIG.territoryMentionMeters) return null
  return { meters, isStart: earlier.length === 0 }
}
