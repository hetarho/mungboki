// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { distanceStepSource } from '../domain/walk/stepSource.ts'
import { fakePositions, memoryRepositories } from '../features/walk/walkFakes.ts'
import { AppShell } from './AppShell.tsx'
import { DevicesContext, RepositoriesContext } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

function Address() {
  return <output>{useLocation().pathname}</output>
}

afterEach(cleanup)

describe('home', () => {
  it('opens the Walking route from the start button', async () => {
    const devices = {
      positions: fakePositions().source,
      steps: distanceStepSource,
      keepScreenAwake: () => () => {},
      now: () => 90_000,
      timezoneOffsetAt: () => 0,
      resizePhoto: async () => ({ ok: false as const, error: 'unreadable' as const }),
    }
    const memory = memoryRepositories({ dog: { name: '뭉치', dailyGoalKm: 2 } })
    await act(async () => {
      render(
        <DevicesContext value={devices}>
          <RepositoriesContext value={memory.repositories}>
            <MemoryRouter initialEntries={[ROUTE_PATHS.home]}>
              <AppShell />
              <Address />
            </MemoryRouter>
          </RepositoriesContext>
        </DevicesContext>,
      )
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '산책 시작하기' }))
    })
    expect(screen.getByRole('status').textContent).toBe(ROUTE_PATHS.walking)
  })
})
