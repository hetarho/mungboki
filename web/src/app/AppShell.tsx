import { useRoutes } from 'react-router-dom'
import styles from './AppShell.module.css'
import { appRoutes } from './routes.ts'
import { SignInProvider } from './SignInProvider.tsx'

export function AppShell() {
  const screen = useRoutes(appRoutes)
  return (
    <SignInProvider>
      <div className={styles.column}>{screen}</div>
    </SignInProvider>
  )
}
