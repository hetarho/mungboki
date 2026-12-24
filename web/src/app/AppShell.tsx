import { useRoutes } from 'react-router-dom'
import styles from './AppShell.module.css'
import { appRoutes } from './routes.ts'
import { useOfferUnfinishedWalk } from './useOfferUnfinishedWalk.ts'

export function AppShell() {
  useOfferUnfinishedWalk()
  return <div className={styles.column}>{useRoutes(appRoutes)}</div>
}
