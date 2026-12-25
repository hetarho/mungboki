import { Card } from '../../ui/Card.tsx'
import type { FinishProblem } from './useWalkRecording.ts'
import styles from './WalkingScreen.module.css'

type FinishProblemCardProps = {
  problem: FinishProblem | null
  onSaveWithoutProfile: () => void
}

/** Says why the finished walk is not saved yet, and what the owner can do about it. */
export function FinishProblemCard({ problem, onSaveWithoutProfile }: FinishProblemCardProps) {
  if (problem === null) return null
  if (problem === 'notSaved') {
    return (
      <Card highlighted>
        <p role="alert" className={styles.line}>
          산책을 저장하지 못했어요. 휴대폰 저장 공간을 확인하고 다시 눌러 주세요.
        </p>
      </Card>
    )
  }
  return (
    <Card highlighted>
      <p role="alert" className={styles.line}>
        강아지 정보를 읽지 못해서 산책을 아직 저장하지 않았어요. 다시 눌러 주세요. 계속 안 되면
        강아지 걸음 없이, 기본 목표로 저장할 수 있어요.
      </p>
      <button type="button" className={styles.secondary} onClick={onSaveWithoutProfile}>
        강아지 걸음 없이 저장하기
      </button>
    </Card>
  )
}
