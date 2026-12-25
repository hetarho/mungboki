import { Link } from 'react-router-dom'
import type { DogRepository } from '../../domain/dog.ts'
import { diaryLine } from '../../domain/motivation/diary.ts'
import type { TimezoneOffsetAt } from '../../domain/motivation/localDay.ts'
import type { WalkRepository } from '../../domain/walk/walk.ts'
import { Card } from '../../ui/Card.tsx'
import { DiaryCard } from '../../ui/DiaryCard.tsx'
import { formatDate, formatDuration, formatKm } from '../../ui/format.ts'
import { RouteMap } from '../../ui/RouteMap.tsx'
import { Screen } from '../../ui/Screen.tsx'
import { Stats } from '../../ui/Stats.tsx'
import styles from './History.module.css'
import { useSavedWalk } from './useSavedWalk.ts'

type WalkDetailScreenProps = {
  /** `null` when the address names no walk. */
  walkId: string | null
  walks: WalkRepository
  dog: DogRepository
  timezoneOffsetAt: TimezoneOffsetAt
  /** The address of the list. */
  listHref: string
}

export function WalkDetailScreen({
  walkId,
  walks,
  dog,
  timezoneOffsetAt,
  listHref,
}: WalkDetailScreenProps) {
  const saved = useSavedWalk(walkId, walks, dog)

  function content() {
    if (saved.status !== 'found') {
      return saved.status === 'missing' ? <Card>산책 기록을 찾지 못했어요.</Card> : null
    }
    const { walk, dogName } = saved
    return (
      <>
        <Card>
          <p className={styles.detailDate}>{formatDate(walk.startedAt)}</p>
          <Stats
            items={[
              { label: '거리 (km)', value: formatKm(walk.distanceMeters) },
              { label: '시간', value: formatDuration(walk.durationMs) },
            ]}
          />
        </Card>
        {saved.walks && (
          <DiaryCard dogName={dogName} line={diaryLine(walk, saved.walks, timezoneOffsetAt)} />
        )}
        {walk.route.length > 0 ? (
          <RouteMap route={walk.route} />
        ) : (
          <Card>이 산책은 지도에 그릴 길이 없어요.</Card>
        )}
      </>
    )
  }

  return (
    <Screen title="지난 산책">
      {content()}
      <Link className={styles.back} to={listHref}>
        기록 목록으로
      </Link>
    </Screen>
  )
}
