import { Artwork } from '../../ui/Artwork.tsx'
import { Screen } from '../../ui/Screen.tsx'
import styles from './Dog.module.css'
import { DogForm } from './DogForm.tsx'
import type { DogFormDeps } from './useDogForm.ts'

export function DogSetupScreen(deps: DogFormDeps) {
  return (
    <Screen title="강아지 등록">
      <Artwork name="setupWelcome" className={styles.welcomeArtwork} />
      <p className={styles.welcomeNote}>함께 걸을 강아지를 소개해 주세요.</p>
      <DogForm {...deps} saved={null} submitLabel="시작하기" />
    </Screen>
  )
}
