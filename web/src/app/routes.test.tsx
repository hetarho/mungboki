// @vitest-environment jsdom
// The walking route loads Leaflet, which needs a DOM as soon as it is imported.
import { act, cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { distanceStepSource } from '../domain/walk/stepSource.ts'
import { fakePositions, memoryRepositories } from '../features/walk/walkFakes.ts'
import { AppShell } from './AppShell.tsx'
import { DevicesContext, RepositoriesContext } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

/** Setup opens only while no dog is saved, and login only while signed out. */
async function renderAt(path: string): Promise<HTMLElement> {
  const dog = path === ROUTE_PATHS.dogSetup ? undefined : { name: '뭉치', dailyGoalKm: 2 }
  const devices = {
    positions: fakePositions().source,
    steps: distanceStepSource,
    keepScreenAwake: () => () => {},
    now: () => 90_000,
    timezoneOffsetAt: () => 0,
    resizePhoto: async () => ({ ok: false as const, error: 'unreadable' as const }),
  }
  const signedIn = path !== ROUTE_PATHS.login
  let container: HTMLElement | undefined
  await act(async () => {
    container = render(
      <DevicesContext value={devices}>
        <RepositoriesContext value={memoryRepositories({ dog, signedIn }).repositories}>
          <MemoryRouter initialEntries={[path]}>
            <AppShell />
          </MemoryRouter>
        </RepositoriesContext>
      </DevicesContext>,
    ).container
  })
  if (!container) throw new Error('nothing was rendered')
  return container
}

afterEach(cleanup)

const TABBED = [
  ROUTE_PATHS.home,
  ROUTE_PATHS.history,
  ROUTE_PATHS.walkDetail,
  ROUTE_PATHS.dog,
]
const FULL_SCREEN = [
  ROUTE_PATHS.login,
  ROUTE_PATHS.walking,
  ROUTE_PATHS.walkResult,
  ROUTE_PATHS.dogSetup,
]

describe('route table', () => {
  it.each(TABBED)('%s renders a screen with the tab bar', async (path) => {
    const page = await renderAt(path)
    expect(page.querySelector('main')).not.toBeNull()
    expect(page.querySelector('nav')).not.toBeNull()
  })

  it.each(FULL_SCREEN)('%s renders a screen without the tab bar', async (path) => {
    const page = await renderAt(path)
    expect(page.querySelector('main')).not.toBeNull()
    expect(page.querySelector('nav')).toBeNull()
  })

  it('gives every route its own screen', async () => {
    const titles = []
    for (const path of Object.values(ROUTE_PATHS)) {
      titles.push((await renderAt(path)).querySelector('h1')?.textContent)
      cleanup()
    }
    expect(titles).not.toContain(undefined)
    expect(new Set(titles).size).toBe(titles.length)
  })
})
