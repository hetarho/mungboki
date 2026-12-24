import { Minus, Plus } from 'lucide-react'
import { DOG_CONFIG } from '../../domain/dogConfig.ts'
import styles from './Dog.module.css'
import { stepGoal } from './dogDraft.ts'

type GoalStepperProps = {
  label: string
  goalKm: number
  onChange: (goalKm: number) => void
}

export function GoalStepper({ label, goalKm, onChange }: GoalStepperProps) {
  return (
    <fieldset className={styles.goal}>
      <legend>{label}</legend>
      <button
        type="button"
        className={styles.step}
        aria-label="목표 줄이기"
        disabled={goalKm <= DOG_CONFIG.goalMinKm}
        onClick={() => onChange(stepGoal(goalKm, -1))}
      >
        <Minus aria-hidden />
      </button>
      <strong className={styles.goalValue} aria-live="polite">
        {goalKm.toFixed(1)} km
      </strong>
      <button
        type="button"
        className={styles.step}
        aria-label="목표 늘리기"
        disabled={goalKm >= DOG_CONFIG.goalMaxKm}
        onClick={() => onChange(stepGoal(goalKm, 1))}
      >
        <Plus aria-hidden />
      </button>
    </fieldset>
  )
}
