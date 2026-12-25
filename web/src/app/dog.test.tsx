// @vitest-environment jsdom
// The walking route loads Leaflet, which needs a DOM as soon as it is imported.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import type { KeyValueStorage } from '../data/browserStorage.ts'
import { storageDogRepository } from '../data/storageDogRepository.ts'
import type { Dog, DogRepository, PhotoResizer } from '../domain/dog.ts'
import { fakePositions, memoryRepositories } from '../features/walk/walkFakes.ts'
import { AppShell } from './AppShell.tsx'
import { DevicesContext, RepositoriesContext } from './composition.ts'
import { ROUTE_PATHS } from './routePaths.ts'

const SMALL_PHOTO = 'data:image/jpeg;base64,c21hbGw='

const saved: Dog = { name: '뭉치', dailyGoalKm: 2 }

/** The real repository over storage kept in memory, which can be made to run out of room. */
function memoryDogs(seed?: Dog) {
  const items = new Map<string, string>()
  let full = false
  const storage: KeyValueStorage = {
    getItem: (key) => items.get(key) ?? null,
    setItem(key, value) {
      if (full) throw new DOMException('no room', 'QuotaExceededError')
      items.set(key, value)
    },
    removeItem: (key) => void items.delete(key),
    key: (index) => [...items.keys()][index] ?? null,
    get length() {
      return items.size
    },
  }
  const dogs = storageDogRepository(storage)
  if (seed) void dogs.save(seed)
  return { dogs, fill: () => void (full = true) }
}

async function savedDog(dogs: DogRepository) {
  const loaded = await dogs.load()
  return loaded.ok ? loaded.value : loaded.error
}

async function openApp(
  dogs: DogRepository,
  path: string = ROUTE_PATHS.home,
  resizePhoto: PhotoResizer = async () => ({ ok: true, value: SMALL_PHOTO }),
) {
  const devices = {
    positions: fakePositions().source,
    keepScreenAwake: () => () => {},
    now: () => Date.UTC(2026, 5, 15),
    timezoneOffsetAt: () => 0,
    resizePhoto,
  }
  await act(async () => {
    render(
      <DevicesContext value={devices}>
        <RepositoriesContext value={{ ...memoryRepositories().repositories, dog: dogs }}>
          <MemoryRouter initialEntries={[path]}>
            <AppShell />
          </MemoryRouter>
        </RepositoriesContext>
      </DevicesContext>,
    )
  })
}

const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name)
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
const tap = (name: string) => act(async () => void fireEvent.click(button(name)))
const type = (name: string, value: string) =>
  act(async () => void fireEvent.change(field(name), { target: { value } }))
const pickPhoto = () =>
  act(async () =>
    void fireEvent.change(field('사진 고르기'), {
      target: { files: [new File(['large'], 'dog.png', { type: 'image/png' })] },
    }),
  )
const heading = () => screen.getByRole('heading', { level: 1 }).textContent

afterEach(cleanup)

describe('first visit (DESIGN-6)', () => {
  it('opens dog setup, leads Home after saving a name and skips setup afterwards', async () => {
    const { dogs } = memoryDogs()
    await openApp(dogs)
    expect(heading()).toBe('강아지 등록')
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(button('시작하기').disabled).toBe(true)

    await type('이름', '  뭉치 ')
    await tap('시작하기')
    expect(screen.getByRole('button', { name: '산책 시작하기' })).toBeDefined()
    expect(await savedDog(dogs)).toEqual({ name: '뭉치', dailyGoalKm: 2 })

    cleanup()
    await openApp(dogs)
    expect(screen.getByRole('button', { name: '산책 시작하기' })).toBeDefined()
    cleanup()
    await openApp(dogs, ROUTE_PATHS.dogSetup)
    expect(screen.getByRole('button', { name: '산책 시작하기' })).toBeDefined()
  })
})

describe('My dog (DOG-1, DOG-2, DOG-3)', () => {
  it('edits every field, saving the downscaled photo', async () => {
    const { dogs } = memoryDogs(saved)
    await openApp(dogs, ROUTE_PATHS.dog)
    await type('이름', '콩')
    await type('견종 (선택)', '푸들')
    await type('태어난 해 (선택)', '2021')
    await pickPhoto()
    await tap('목표 늘리기')
    await tap('저장하기')

    expect(screen.getByRole('status').textContent).toBe('저장했어요.')
    expect(screen.getByRole('img', { name: '강아지 사진' }).getAttribute('src')).toBe(SMALL_PHOTO)
    expect(await savedDog(dogs)).toEqual({
      name: '콩',
      breed: '푸들',
      birthYear: 2021,
      photoDataUrl: SMALL_PHOTO,
      dailyGoalKm: 2.5,
    })
  })

  it('says which size the paw steps of the saved breed use (MOTIVE-10)', async () => {
    await openApp(memoryDogs(saved).dogs, ROUTE_PATHS.dog)
    const sizeLine = () => screen.getByText(/^멍보는/).textContent
    expect(sizeLine()).toBe('멍보는 소형견 걸음으로 어림해서 세요.')
    await type('견종 (선택)', '골든 리트리버')
    expect(sizeLine()).toContain('소형견')
    await tap('저장하기')
    expect(sizeLine()).toContain('대형견')
  })

  it.each([
    { from: 1, control: '목표 줄이기', limit: '0.5 km' },
    { from: 9.5, control: '목표 늘리기', limit: '10.0 km' },
  ])('stops the goal at $limit', async ({ from, control, limit }) => {
    await openApp(memoryDogs({ ...saved, dailyGoalKm: from }).dogs, ROUTE_PATHS.dog)
    await tap(control)
    expect(screen.getByText(limit)).toBeDefined()
    expect(button(control).disabled).toBe(true)
  })

  it('cannot save an empty name', async () => {
    const { dogs } = memoryDogs(saved)
    await openApp(dogs, ROUTE_PATHS.dog)
    await type('이름', '   ')
    expect(button('저장하기').disabled).toBe(true)
    await act(async () => void fireEvent.submit(field('이름')))
    expect(await savedDog(dogs)).toEqual(saved)
  })

  it('rejects a birth year in the future', async () => {
    const { dogs } = memoryDogs(saved)
    await openApp(dogs, ROUTE_PATHS.dog)
    await type('태어난 해 (선택)', '2027')
    await tap('저장하기')
    expect(screen.getByRole('alert').textContent).toContain('태어난 해')
    expect(await savedDog(dogs)).toEqual(saved)
  })

  it('says so and keeps the previous profile when storage is full', async () => {
    const { dogs, fill } = memoryDogs(saved)
    await openApp(dogs, ROUTE_PATHS.dog)
    fill()
    await type('이름', '콩')
    await tap('저장하기')
    expect(screen.getByRole('alert').textContent).toContain('저장하지 못했어요')
    expect(await savedDog(dogs)).toEqual(saved)
  })

  it('says so when a picked photo cannot be read', async () => {
    await openApp(memoryDogs(saved).dogs, ROUTE_PATHS.dog, async () => ({
      ok: false,
      error: 'unreadable',
    }))
    await pickPhoto()
    expect(screen.getByRole('alert').textContent).toContain('불러오지 못했어요')
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('says that records live on this device', async () => {
    await openApp(memoryDogs(saved).dogs, ROUTE_PATHS.dog)
    expect(screen.getByText(/이 휴대폰에만 저장돼요. 브라우저 데이터를 지우면/)).toBeDefined()
  })
})
