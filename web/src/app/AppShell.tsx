import { useRoutes } from 'react-router-dom'
import styles from './AppShell.module.css'
import { appRoutes } from './routes.ts'

export function AppShell() {
  return <div className={styles.column}>{useRoutes(appRoutes)}</div>
}
