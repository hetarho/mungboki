// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { PhotoField } from './PhotoField.tsx'

afterEach(cleanup)

it('uses the default artwork until the owner has a photo', () => {
  const photoDataUrl = 'data:image/jpeg;base64,AA=='
  const onPick = () => {}
  const { rerender } = render(
    <PhotoField disabled={false} onPick={onPick} photoDataUrl={undefined} />,
  )
  expect(screen.getByRole('img', { name: '기본 강아지 그림' })).toBeDefined()

  rerender(<PhotoField disabled={false} onPick={onPick} photoDataUrl={photoDataUrl} />)
  expect(screen.queryByRole('img', { name: '기본 강아지 그림' })).toBeNull()
  expect(screen.getByRole('img', { name: '강아지 사진' }).getAttribute('src')).toBe(photoDataUrl)
})
