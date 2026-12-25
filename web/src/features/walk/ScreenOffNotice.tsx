import { useEffect, useState } from 'react'
import type { ScreenNoticeRepository } from '../../domain/walk/screenNotice.ts'
import { Button } from '../../ui/Button.tsx'
import { Card } from '../../ui/Card.tsx'
import styles from './WalkingScreen.module.css'

/** Tells the owner, until they acknowledge it once, what stops the recording (WALK-6). */
export function ScreenOffNotice({ repository }: { repository: ScreenNoticeRepository }) {
  const [isDue, setDue] = useState(false)

  useEffect(() => {
    let cancelled = false
    void repository.isAcknowledged().then((result) => {
      if (!cancelled) setDue(!(result.ok && result.value))
    })
    return () => {
      cancelled = true
    }
  }, [repository])

  if (!isDue) return null
  const acknowledge = () => {
    setDue(false)
    // If this cannot be saved, the notice simply shows again on the next walk.
    void repository.acknowledge()
  }
  return (
    <Card highlighted>
      <p className={styles.line}>
        화면이 꺼지거나 앱을 벗어나면 기록이 멈춰요. 산책하는 동안에는 화면을 켜 두세요.
      </p>
      <div className={styles.noticeAction}>
        <Button variant="secondary" onClick={acknowledge}>
          알겠어요
        </Button>
      </div>
    </Card>
  )
}
