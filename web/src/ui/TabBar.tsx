import type { ComponentType } from 'react'
import { NavLink } from 'react-router-dom'
import styles from './TabBar.module.css'

export type Tab = {
  to: string
  label: string
  Icon: ComponentType<{ 'aria-hidden': boolean }>
}

export function TabBar({ tabs }: { tabs: readonly Tab[] }) {
  return (
    <nav className={styles.bar} aria-label="주요 메뉴">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) => (isActive ? `${styles.tab} ${styles.active}` : styles.tab)}
        >
          <Icon aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
