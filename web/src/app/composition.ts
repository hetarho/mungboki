// The one place that constructs repository implementations (ARCH-5) and picks the device adapters.
import { createContext, useContext } from 'react'
import { browserStorage } from '../data/browserStorage.ts'
import { geolocationSource } from '../data/geolocationSource.ts'
import { resizePhoto } from '../data/imageResize.ts'
import { storageActiveWalkRepository } from '../data/storageActiveWalkRepository.ts'
import { storageDogRepository } from '../data/storageDogRepository.ts'
import { storageScreenNoticeRepository } from '../data/storageScreenNoticeRepository.ts'
import { storageSignInRepository } from '../data/storageSignInRepository.ts'
import { storageWalkRepository } from '../data/storageWalkRepository.ts'
import { keepScreenAwake } from '../data/wakeLock.ts'
import type { DogRepository, PhotoResizer } from '../domain/dog.ts'
import type { TimezoneOffsetAt } from '../domain/motivation/localDay.ts'
import type { SignInRepository } from '../domain/signIn.ts'
import type { ActiveWalkRepository } from '../domain/walk/activeWalk.ts'
import type { PositionSource } from '../domain/walk/positionSource.ts'
import type { ScreenNoticeRepository } from '../domain/walk/screenNotice.ts'
import { distanceStepSource, type StepSource } from '../domain/walk/stepSource.ts'
import type { WalkRepository } from '../domain/walk/walk.ts'

export type Repositories = {
  signIn: SignInRepository
  dog: DogRepository
  walks: WalkRepository
  activeWalk: ActiveWalkRepository
  screenNotice: ScreenNoticeRepository
}

/** Defaults to device storage; a test provides its own repositories. */
export const RepositoriesContext = createContext<Repositories>({
  signIn: storageSignInRepository(browserStorage),
  dog: storageDogRepository(browserStorage),
  walks: storageWalkRepository(browserStorage),
  activeWalk: storageActiveWalkRepository(browserStorage),
  screenNotice: storageScreenNoticeRepository(browserStorage),
})

export function useRepositories(): Repositories {
  return useContext(RepositoriesContext)
}

/** The parts of the phone the app reaches, other than storage. */
export type Devices = {
  positions: PositionSource
  /** The owner's steps of a walk (ARCH-3). */
  steps: StepSource
  keepScreenAwake: () => () => void
  now: () => number
  timezoneOffsetAt: TimezoneOffsetAt
  resizePhoto: PhotoResizer
}

/** Defaults to the browser; a test provides its own devices. */
export const DevicesContext = createContext<Devices>({
  positions: geolocationSource,
  steps: distanceStepSource,
  keepScreenAwake,
  now: () => Date.now(),
  timezoneOffsetAt: (at) => new Date(at).getTimezoneOffset(),
  resizePhoto,
})

export function useDevices(): Devices {
  return useContext(DevicesContext)
}
