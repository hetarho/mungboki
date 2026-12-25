import { Link } from 'react-router-dom'
import type { DogRepository } from '../../domain/dog.ts'
import { diaryLine } from '../../domain/motivation/diary.ts'
import { withName } from '../../domain/motivation/greetings.ts'
import type { TimezoneOffsetAt } from '../../domain/motivation/localDay.ts'
import type { WalkRepository } from '../../domain/walk/walk.ts'
import { Button } from '../../ui/Button.tsx'
import { Card } from '../../ui/Card.tsx'
import { formatDate, formatDuration, formatKm } from '../../ui/format.ts'
import { Screen } from '../../ui/Screen.tsx'
import styles from './History.module.css'
import { useHistory } from './useHistory.ts'

type HistoryScreenProps = {
  walks: WalkRepository
  dog: DogRepository
  timezoneOffsetAt: TimezoneOffsetAt
  /** The address that opens one walk. */
  walkHref: (walkId: string) => string
  onStartWalk: () => void
}

export function HistoryScreen({
  walks,
  dog,
  timezoneOffsetAt,
  walkHref,
  onStartWalk,
}: HistoryScreenProps) {
  const history = useHistory(walks, dog)
  if (!history) return null

  const title = `${history.dogName}의 산책 일기`
  if (history.status === 'failed') {
    return (
      <Screen title={title}>
        <Card>산책 기록을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</Card>
      </Screen>
    )
  }

  const { dogName, record } = history
  const { walks: list, unreadable } = history.list

  function content() {
    if (list.length === 0 && unreadable.length === 0) {
      return (
        <>
          <Card>
            {/* Tinted block until the artwork exists (DESIGN-7). */}
            <div className={styles.artwork} />
            <strong>{withName(dogName)} 첫 산책, 가볍게 시작해 볼까요?</strong>
            <p className={styles.note}>다녀온 산책이 여기에 차곡차곡 쌓여요.</p>
          </Card>
          <div className={styles.actions}>
            <Button onClick={onStartWalk}>산책하러 가기</Button>
          </div>
        </>
      )
    }
    return (
      <>
        {unreadable.length > 0 && <Card>읽지 못한 기록이 {unreadable.length}개 있어요.</Card>}
        <ul className={styles.list}>
          {list.map((walk) => (
            <li key={walk.id}>
              <Link className={styles.link} to={walkHref(walk.id)}>
                <Card>
                  <span className={styles.date}>{formatDate(walk.startedAt)}</span>
                  <span className={styles.diary}>{diaryLine(walk, record, timezoneOffsetAt)}</span>
                  <span className={styles.numbers}>
                    <strong>{formatKm(walk.distanceMeters)} km</strong>
                    <span>{formatDuration(walk.durationMs)}</span>
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return <Screen title={title}>{content()}</Screen>
}
