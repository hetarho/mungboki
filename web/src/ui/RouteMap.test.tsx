// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { TrackPoint } from '../domain/walk/trackPoint.ts'
import { pointAt } from '../domain/walk/trackPointFixture.ts'
import { RouteMap } from './RouteMap.tsx'

const WIDTH = 400
const HEIGHT = 300

// jsdom lays nothing out, and Leaflet fits its view to the size of the map.
beforeEach(() => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(WIDTH)
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(HEIGHT)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const along = (...longitudes: number[]): TrackPoint[] =>
  longitudes.map((longitude) => ({ ...pointAt(0, 0), longitude }))

/** The horizontal pixels each drawn line runs through. */
function drawnLines(map: ReactElement): number[][] {
  const path = render(map).container.querySelector('path')?.getAttribute('d') ?? ''
  return path
    .split('M')
    .slice(1)
    .map((line) => line.split('L').map((point) => Number(point.split(' ')[0])))
}

describe('map across the 180th meridian (WALK-14)', () => {
  it('fits routes on both sides closely, each as its own line', () => {
    const lines = drawnLines(
      <RouteMap route={along(179.997, 179.999)} otherRoutes={[along(-179.999, -179.997)]} />,
    )
    expect(lines).toHaveLength(2)
    const [west, east] = lines
    expect(west[1] - west[0]).toBeGreaterThan(50)
    expect(east[1] - east[0]).toBeGreaterThan(50)
    expect(east[0]).toBeGreaterThan(west[1])
    expect(west[0]).toBeGreaterThanOrEqual(0)
    expect(east[1]).toBeLessThanOrEqual(WIDTH)
  })

  it('draws a crossing route the short way, also around the live position', () => {
    const crossing = along(179.999, -179.999)
    const [finished] = drawnLines(<RouteMap route={crossing} />)
    expect(finished[1] - finished[0]).toBeGreaterThan(50)
    expect(finished[1] - finished[0]).toBeLessThan(WIDTH)
    cleanup()
    const [live] = drawnLines(<RouteMap route={crossing} position={crossing[1]} />)
    expect(live[1]).toBe(WIDTH / 2)
    expect(live[0]).toBeLessThan(live[1])
  })
})
