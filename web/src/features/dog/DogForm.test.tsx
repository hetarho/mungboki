// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Dog } from '../../domain/dog.ts'
import { DogForm } from './DogForm.tsx'

afterEach(cleanup)

function openForm(saved: Dog | null = null) {
  const written: Dog[] = []
  render(
    <DogForm
      saved={saved}
      submitLabel="저장하기"
      currentYear={2026}
      resizePhoto={async () => ({ ok: false, error: 'unreadable' })}
      dogs={{
        load: async () => ({ ok: true, value: saved }),
        save: async (dog) => {
          written.push(dog)
          return { ok: true, value: undefined }
        },
      }}
    />,
  )
  return written
}

const field = (name: string | RegExp) => screen.getByLabelText<HTMLInputElement>(name)
const ratioField = () => field(/내가 한 걸음 걸을 때/)
const type = (input: HTMLInputElement, value: string) =>
  act(async () => void fireEvent.change(input, { target: { value } }))
const save = () =>
  act(async () => void fireEvent.click(screen.getByRole('button', { name: '저장하기' })))

async function fill({ breed = '말티즈', weight = '3', ratio = '' }) {
  await type(field('이름'), '뭉치')
  await type(field('견종'), breed)
  await type(field('몸무게 (kg)'), weight)
  await type(ratioField(), ratio)
}

describe('dog form entry rules (DOG-1, DOG-6, DOG-8)', () => {
  it.each([
    { entry: { breed: '  ' }, named: '견종' },
    { entry: { weight: '' }, named: '몸무게' },
    { entry: { weight: '0.4' }, named: '몸무게' },
    { entry: { weight: '100.1' }, named: '몸무게' },
    { entry: { weight: '3.25' }, named: '몸무게' },
    { entry: { weight: '세 키로' }, named: '몸무게' },
    { entry: { ratio: '0.4' }, named: '걸음 수' },
    { entry: { ratio: '10.1' }, named: '걸음 수' },
    { entry: { ratio: '2.55' }, named: '걸음 수' },
  ])('does not save $entry and names $named', async ({ entry, named }) => {
    const written = openForm()
    await fill(entry)
    await save()
    expect(screen.getByRole('alert').textContent).toContain(named)
    expect(written).toEqual([])
  })

  it.each([
    { weight: '0.5', ratio: '0.5' },
    { weight: '100', ratio: '10' },
  ])('saves the limits: $weight kg, ratio $ratio', async ({ weight, ratio }) => {
    const written = openForm()
    await fill({ weight, ratio })
    await save()
    expect(written).toEqual([
      {
        name: '뭉치',
        breed: '말티즈',
        weightKg: Number(weight),
        observedStepRatio: Number(ratio),
        dailyGoalKm: 2,
      },
    ])
  })
})

describe('observed step ratio (DOG-8)', () => {
  it('asks the owner to watch, and shows the default while the entry is empty', async () => {
    openForm()
    await type(field('이름'), '뭉치')
    expect(field('내가 한 걸음 걸을 때 뭉치의 걸음은 몇 번인가요? (선택)')).toBeDefined()
    expect(screen.getByText(/지켜보면서/).textContent).not.toContain('비워 두면')

    await type(field('몸무게 (kg)'), '3')
    expect(screen.getByText(/비워 두면 약 3\.2걸음/)).toBeDefined()

    await type(field('견종'), '닥스훈트')
    await type(field('몸무게 (kg)'), '8')
    expect(screen.getByText(/비워 두면 약 3\.3걸음/)).toBeDefined()

    await type(ratioField(), '2')
    expect(screen.queryByText(/비워 두면/)).toBeNull()
  })
})

describe('a dog saved before breed and weight were asked (DOG-1)', () => {
  it('keeps its breed text and asks for the weight at the next save', async () => {
    const written = openForm({ name: '뭉치', breed: '말티 푸', dailyGoalKm: 2 })
    expect(field('견종').value).toBe('말티 푸')
    expect(field('몸무게 (kg)').value).toBe('')

    await save()
    expect(screen.getByRole('alert').textContent).toContain('몸무게')
    expect(written).toEqual([])
  })
})
