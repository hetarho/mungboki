import { Card } from '../../ui/Card.tsx'
import { formatApproxLength, formatDuration, formatKm } from '../../ui/format.ts'
import type { WalkChoice } from './savedWalk.ts'
import styles from './WalkingScreen.module.css'

type KeepWhichWalkProps = {
  choice: WalkChoice
  onKeepRecord: () => void
  onKeepCopy: () => void
}

/** Asks which of two records of the same walk to keep when they cannot be joined (WALK-8). */
export function KeepWhichWalk({ choice, onKeepRecord, onKeepCopy }: KeepWhichWalkProps) {
  return (
    <>
      <Card>
        <strong>같은 산책의 기록이 두 개예요</strong>
        <p className={styles.line}>
          두 기록을 정확히 합칠 수 없어서 하나만 남길 수 있어요. 고르지 않은 기록에만 있는 길은
          사라져요.
        </p>
      </Card>
      <WalkOption
        name="먼저 저장한 기록"
        walk={choice.record}
        ownMeters={choice.onlyInRecordMeters}
        action="저장한 기록 남기기"
        onKeep={onKeepRecord}
      />
      <WalkOption
        name="이어서 걸은 기록"
        walk={choice.copy}
        ownMeters={choice.onlyInCopyMeters}
        action="이어서 걸은 기록 남기기"
        onKeep={onKeepCopy}
      />
    </>
  )
}

type WalkOptionProps = {
  name: string
  walk: { distanceMeters: number; durationMs: number }
  ownMeters: number
  action: string
  onKeep: () => void
}

function WalkOption({ name, walk, ownMeters, action, onKeep }: WalkOptionProps) {
  return (
    <Card>
      <strong>{name}</strong>
      <p className={styles.line}>
        {formatKm(walk.distanceMeters)} km · {formatDuration(walk.durationMs)}
      </p>
      <p className={styles.line}>여기에만 있는 길 {formatApproxLength(Math.round(ownMeters))}</p>
      <button type="button" className={styles.secondary} onClick={onKeep}>
        {action}
      </button>
    </Card>
  )
}
