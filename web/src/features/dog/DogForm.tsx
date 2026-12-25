import type { Dog } from '../../domain/dog.ts'
import { DOG_CONFIG } from '../../domain/dogConfig.ts'
import { withName } from '../../domain/motivation/greetings.ts'
import { dogSizeOfBreed } from '../../domain/pawSteps/dogSizeOfBreed.ts'
import type { DogSize } from '../../domain/pawSteps/pawStepConfig.ts'
import { Button } from '../../ui/Button.tsx'
import { Card } from '../../ui/Card.tsx'
import styles from './Dog.module.css'
import { GoalStepper } from './GoalStepper.tsx'
import { PhotoField } from './PhotoField.tsx'
import { useDogForm, type DogFormDeps, type DogFormOutcome } from './useDogForm.ts'

type DogFormProps = DogFormDeps & {
  /** The profile being edited, or `null` on first setup. */
  saved: Dog | null
  submitLabel: string
}

const SIZE_LABELS: Record<DogSize, string> = {
  small: '소형견',
  medium: '중형견',
  large: '대형견',
}

function messageFor(outcome: DogFormOutcome, currentYear: number): string {
  switch (outcome) {
    case 'saved':
      return '저장했어요.'
    case 'name':
      return '강아지 이름을 알려 주세요.'
    case 'birthYear':
      return `태어난 해는 ${currentYear - DOG_CONFIG.oldestAgeYears}부터 ${currentYear} 사이의 숫자로 적어 주세요.`
    case 'unreadable':
      return '이 사진은 불러오지 못했어요. 다른 사진을 골라 주세요.'
    case 'full':
      return '저장 공간이 부족해서 저장하지 못했어요. 이전 정보는 그대로 남아 있어요.'
    case 'newerVersion':
      return '더 새로운 앱에서 저장한 정보가 있어요. 화면을 새로고침한 뒤 다시 저장해 주세요.'
    case 'unavailable':
    case 'invalid':
      return '저장하지 못했어요. 브라우저의 저장 설정을 확인해 주세요. 이전 정보는 그대로예요.'
  }
}

export function DogForm({ saved, submitLabel, ...deps }: DogFormProps) {
  const form = useDogForm(saved, deps)
  const { draft } = form

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault()
        void form.save()
      }}
    >
      <PhotoField
        photoDataUrl={draft.photoDataUrl}
        disabled={form.busy}
        onPick={(photo) => void form.pickPhoto(photo)}
      />
      <Card>
        <div className={styles.fields}>
          <label className={styles.field}>
            이름
            <input
              className={styles.input}
              value={draft.name}
              autoComplete="off"
              onChange={(event) => form.change({ name: event.target.value })}
            />
          </label>
          <label className={styles.field}>
            견종 (선택)
            <input
              className={styles.input}
              value={draft.breed}
              autoComplete="off"
              onChange={(event) => form.change({ breed: event.target.value })}
            />
          </label>
          {saved && (
            <p className={styles.hint}>
              멍보는 {SIZE_LABELS[dogSizeOfBreed(form.savedBreed)]} 걸음으로 어림해서 세요.
            </p>
          )}
          <label className={styles.field}>
            태어난 해 (선택)
            <input
              className={styles.input}
              value={draft.birthYear}
              inputMode="numeric"
              maxLength={4}
              autoComplete="off"
              onChange={(event) => form.change({ birthYear: event.target.value })}
            />
          </label>
        </div>
      </Card>
      <Card>
        <GoalStepper
          label={saved ? `${withName(saved.name)} 하루 목표` : '하루 목표'}
          goalKm={draft.dailyGoalKm}
          onChange={(dailyGoalKm) => form.change({ dailyGoalKm })}
        />
      </Card>
      {form.outcome && (
        <p role={form.outcome === 'saved' ? 'status' : 'alert'} className={styles.message}>
          {messageFor(form.outcome, deps.currentYear)}
        </p>
      )}
      {draft.name.trim() === '' && <p className={styles.note}>이름을 적으면 저장할 수 있어요.</p>}
      <Button type="submit" disabled={!form.canSave}>
        {submitLabel}
      </Button>
    </form>
  )
}
