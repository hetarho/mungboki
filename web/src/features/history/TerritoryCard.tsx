import type { Territory } from '../../domain/walk/territory.ts'
import { Card } from '../../ui/Card.tsx'
import { formatApproxLength } from '../../ui/format.ts'
import { RouteMap } from '../../ui/RouteMap.tsx'
import styles from './History.module.css'

type TerritoryCardProps = { dogName: string; territory: Territory }

/** Every saved route on one map, as the ground the dog knows (WALK-14). */
export function TerritoryCard({ dogName, territory }: TerritoryCardProps) {
  const [newest, ...older] = territory.routes
  return (
    <Card>
      <h2 className={styles.territoryName}>{dogName}의 영역</h2>
      <RouteMap route={newest} otherRoutes={older} />
      <p className={styles.note}>
        지금까지 {formatApproxLength(territory.meters)}의 길을 밟아 봤어요.
      </p>
    </Card>
  )
}
