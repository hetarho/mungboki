// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { PhotoField } from './PhotoField.tsx'

afterEach(cleanup)

describe('photo field', () => {
  it('draws the dog only while there is no photo', () => {
    const field = (photoDataUrl?: string) => (
      <PhotoField photoDataUrl={photoDataUrl} disabled={false} onPick={() => {}} />
    )
    const { rerender } = render(field())
    expect(screen.getByRole('img', { name: '강아지 그림' })).toBeDefined()

    rerender(field('data:image/jpeg;base64,AA=='))
    expect(screen.queryByRole('img', { name: '강아지 그림' })).toBeNull()
    expect(screen.getByRole('img', { name: '강아지 사진' }).getAttribute('src')).toBe(
      'data:image/jpeg;base64,AA==',
    )
  })
})
