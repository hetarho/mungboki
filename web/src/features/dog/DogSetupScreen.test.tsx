// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import setupWelcome from '../../assets/setup-welcome.webp'
import { DogSetupScreen } from './DogSetupScreen.tsx'
import { MyDogScreen } from './MyDogScreen.tsx'
import type { DogFormDeps } from './useDogForm.ts'

afterEach(cleanup)

it('shows decorative welcome artwork only during first setup', async () => {
  const deps: DogFormDeps = {
    dogs: {
      load: async () => ({ ok: true, value: { name: '뭉치', dailyGoalKm: 2 } }),
      save: async () => ({ ok: true, value: undefined }),
    },
    resizePhoto: async () => ({ ok: false, error: 'unreadable' }),
    currentYear: 2026,
  }
  const { container, rerender } = render(<DogSetupScreen {...deps} />)
  const welcomeImage = `img[src="${setupWelcome}"]`

  expect(container.querySelector(welcomeImage)?.getAttribute('alt')).toBe('')

  rerender(<MyDogScreen {...deps} />)
  await screen.findByRole('button', { name: '저장하기' })
  expect(container.querySelector(welcomeImage)).toBeNull()
})
