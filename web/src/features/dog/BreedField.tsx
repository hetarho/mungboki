import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { BREED_CHOICES } from '../../domain/dogSteps.ts'
import styles from './Dog.module.css'
import type { DogDraft } from './dogDraft.ts'

/** The value of the 직접 입력 option. It never becomes the breed. */
const TYPED_OPTION = 'typed'

type BreedFieldProps = {
  breed: string
  /** 직접 입력 is picked. */
  typed: boolean
  onChange: (fields: Partial<DogDraft>) => void
}

/** The breed, picked from the list or typed when it is not listed (DOG-6). */
export function BreedField({ breed, typed, onChange }: BreedFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`

  return (
    <div className={styles.field}>
      <label htmlFor={id}>견종</label>
      <div className={styles.selectBox}>
        <select
          id={id}
          className={styles.select}
          value={typed ? TYPED_OPTION : breed}
          aria-describedby={hintId}
          onChange={(event) => {
            const picked = event.target.value
            const typing = picked === TYPED_OPTION
            onChange({ breed: typing ? '' : picked, breedTyped: typing })
          }}
        >
          <option value="" disabled>
            견종을 골라 주세요
          </option>
          {BREED_CHOICES.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
          <option value={TYPED_OPTION}>직접 입력</option>
        </select>
        <ChevronDown className={styles.selectArrow} aria-hidden />
      </div>
      {typed && (
        <label className={styles.field}>
          견종 이름
          <input
            className={styles.input}
            value={breed}
            autoComplete="off"
            onChange={(event) => onChange({ breed: event.target.value })}
          />
        </label>
      )}
      <p id={hintId} className={styles.hint}>
        잘 모르겠으면 믹스견을 골라 주세요.
      </p>
    </div>
  )
}
