import { formatPawSteps } from './format.ts'
import styles from './PawSteps.module.css'

type PawStepsProps = {
  /** Names what the steps were counted over, such as today. */
  label: string
  steps: number
}

/** The dog's own number: its estimated paw steps (MOTIVE-10). */
export function PawSteps({ label, steps }: PawStepsProps) {
  return (
    <p className={styles.line}>
      <span>{label}</span>
      <strong className={styles.steps}>{formatPawSteps(steps)}</strong>
    </p>
  )
}
