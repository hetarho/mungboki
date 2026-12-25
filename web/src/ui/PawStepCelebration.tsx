import { withName } from '../domain/motivation/greetings.ts'
import { reachesCelebration } from '../domain/pawSteps/pawSteps.ts'
import styles from './PawSteps.module.css'

/** One line once today's paw steps reach 만보, and nothing below it (MOTIVE-1, MOTIVE-10). */
export function PawStepCelebration({ dogName, steps }: { dogName: string; steps: number }) {
  if (!reachesCelebration(steps)) return null
  return (
    <p className={styles.celebration}>{withName(dogName)} 오늘 만보를 채웠어요. 대단한 발걸음이에요!</p>
  )
}
