import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { DogRepository } from '../../domain/dog.ts'
import { withName } from '../../domain/motivation/greetings.ts'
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
  /** The address that opens one walk. */
  walkHref: (walkId: string) => string
  onStartWalk: () => void
}

export function HistoryScreen({ walks, dog, walkHref, onStartWalk }: HistoryScreenProps) {
  const history = useHistory(walks, dog)

  function content() {
    if (history.status !== 'loaded') {
      return history.status === 'failed' ? (
        <Card>산책 기록을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</Card>
      ) : null
    }
    const { walks: list, unreadable } = history.list
    if (list.length === 0 && unreadable.length === 0) {
      return (
        <>
          <Card>
            {/* Tinted block until the artwork exists (DESIGN-7). */}
            <div className={styles.artwork} />
            <strong>{withName(history.dogName)} 첫 산책, 가볍게 시작해 볼까요?</strong>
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
                  <span className={styles.row}>
                    <span className={styles.summary}>
                      <span className={styles.date}>{formatDate(walk.startedAt)}</span>
                      <span className={styles.numbers}>
                        <strong>{formatKm(walk.distanceMeters)} km</strong>
                        <span>{formatDuration(walk.durationMs)}</span>
                      </span>
                    </span>
                    <ChevronRight className={styles.chevron} aria-hidden />
                  </span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return <Screen title="산책 기록">{content()}</Screen>
}
