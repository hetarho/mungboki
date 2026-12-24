import { Dog, History, House } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { TabBar, type Tab } from '../ui/TabBar.tsx'
import { ROUTE_PATHS } from './routePaths.ts'

const TABS: readonly Tab[] = [
  { to: ROUTE_PATHS.home, label: '홈', Icon: House },
  { to: ROUTE_PATHS.history, label: '기록', Icon: History },
  { to: ROUTE_PATHS.dog, label: '우리 강아지', Icon: Dog },
]

export function TabLayout() {
  return (
    <>
      <Outlet />
      <TabBar tabs={TABS} />
    </>
  )
}
