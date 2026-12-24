import { Link } from 'react-router-dom'
import type { WalkRepository } from '../../domain/walk/walk.ts'
import { Card } from '../../ui/Card.tsx'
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
  /** The address of the list. */
  listHref: string
}

export function WalkDetailScreen({ walkId, walks, listHref }: WalkDetailScreenProps) {
  const saved = useSavedWalk(walkId, walks)

  function content() {
    if (saved.status !== 'found') {
      return saved.status === 'missing' ? <Card>산책 기록을 찾지 못했어요.</Card> : null
    }
    const { walk } = saved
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
