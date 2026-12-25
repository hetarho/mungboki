import { useId } from 'react'
import { DOG_CONFIG } from '../../domain/dogConfig.ts'
import { BreedField } from './BreedField.tsx'
import styles from './Dog.module.css'
import { draftDefaultRatio, type DogDraft } from './dogDraft.ts'

type DogStepFieldsProps = {
  draft: DogDraft
  onChange: (fields: Partial<DogDraft>) => void
}

/** What the dog's steps are worked out from: breed, weight and what the owner counted. */
export function DogStepFields({ draft, onChange }: DogStepFieldsProps) {
  const id = useId()
  const ratioHintId = `${id}-ratio-hint`
  const name = draft.name.trim() || DOG_CONFIG.unnamedName
  const defaultRatio = draftDefaultRatio(draft)

  return (
    <>
      <BreedField breed={draft.breed} typed={draft.breedTyped} onChange={onChange} />
      <label className={styles.field}>
        몸무게 (kg)
        <input
          className={styles.input}
          value={draft.weightKg}
          inputMode="decimal"
          autoComplete="off"
          onChange={(event) => onChange({ weightKg: event.target.value })}
        />
      </label>
      <div className={styles.field}>
        <label className={styles.field}>
          내가 한 걸음 걸을 때 {name}의 걸음은 몇 번인가요? (선택)
          <input
            className={styles.input}
            value={draft.observedStepRatio}
            inputMode="decimal"
            autoComplete="off"
            aria-describedby={ratioHintId}
            onChange={(event) => onChange({ observedStepRatio: event.target.value })}
          />
        </label>
        <p id={ratioHintId} className={styles.hint}>
          지켜보면서 앞발이 땅에 닿는 횟수를 세어 보세요. 왼발이든 오른발이든 한 번 닿으면 한 걸음이에요.
          {draft.observedStepRatio.trim() === '' &&
            defaultRatio !== null &&
            ` 비워 두면 약 ${defaultRatio.toFixed(1)}걸음으로 계산해요.`}
        </p>
      </div>
    </>
  )
}
