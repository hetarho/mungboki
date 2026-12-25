import { dogStepsOf } from '../../domain/dogSteps.ts'
import { distanceOnDayMeters } from '../../domain/walk/dayProgress.ts'
import type { ScreenNoticeRepository } from '../../domain/walk/screenNotice.ts'
import { Button } from '../../ui/Button.tsx'
import { Card } from '../../ui/Card.tsx'
import { formatDuration, formatKm } from '../../ui/format.ts'
import { Screen } from '../../ui/Screen.tsx'
import { FinishProblemCard } from './FinishProblemCard.tsx'
import { KeepWhichWalk } from './KeepWhichWalk.tsx'
import { LiveWalkView } from './LiveWalkView.tsx'
import { LocationHelp } from './LocationHelp.tsx'
import { ScreenOffNotice } from './ScreenOffNotice.tsx'
import { useDayProgress } from './useDayProgress.ts'
import { useDogStepProfile } from './useDogStepProfile.ts'
import { useWalkRecording, type WalkRecordingDeps } from './useWalkRecording.ts'
import styles from './WalkingScreen.module.css'

type WalkingScreenProps = WalkRecordingDeps & {
  screenNotice: ScreenNoticeRepository
  /** The walk was saved under this id. */
  onFinished: (walkId: string) => void
  /** The owner leaves without walking. */
  onLeave: () => void
}

export function WalkingScreen({ screenNotice, onFinished, onLeave, ...deps }: WalkingScreenProps) {
  const walk = useWalkRecording(deps, onFinished)
  const day = useDayProgress(deps.dog, deps.walks)
  const dogProfile = useDogStepProfile(deps.dog)
  const { session, saved } = walk

  if (session.status === 'walking' || session.status === 'paused') {
    const dogSteps = dogProfile && dogStepsOf(deps.steps.stepsOf(session), dogProfile.stepRatio)
    return (
      <Screen title="산책 중">
        <ScreenOffNotice repository={screenNotice} />
        {walk.failure && <LocationHelp failure={walk.failure} />}
        {walk.saveFailed && (
          <Card highlighted>
            <p role="alert" className={styles.line}>
              걷는 기록을 저장하지 못하고 있어요. 화면을 닫지 말고 휴대폰 저장 공간을 확인해 주세요.
            </p>
          </Card>
        )}
        <FinishProblemCard
          problem={walk.finishProblem}
          onSaveWithoutProfile={() => walk.finish(session, true)}
        />
        <LiveWalkView
          session={session}
          clock={walk.clock}
          dogSteps={
            dogProfile && dogSteps !== null ? { dogName: dogProfile.dogName, dogSteps } : null
          }
          today={
            day && {
              distanceMeters: distanceOnDayMeters(day.walks, session),
              goalMeters: day.goalMeters,
            }
          }
          onPause={walk.pause}
          onResume={walk.resume}
          onFinish={() => walk.finish(session)}
        />
      </Screen>
    )
  }

  function idleContent() {
    if (walk.requesting) {
      return (
        <>
          <Card>위치를 확인하고 있어요…</Card>
          <button type="button" className={styles.secondary} onClick={walk.cancelRequest}>
            취소
          </button>
        </>
      )
    }
    if (saved.status === 'loading') return null
    if (saved.status === 'choose') {
      return (
        <KeepWhichWalk
          choice={saved}
          onKeepRecord={() => walk.keepRecord(saved)}
          onKeepCopy={() => walk.keepCopy(saved)}
        />
      )
    }
    if (saved.status === 'found') {
      const { activeWalk, canContinue } = saved
      return (
        <>
          <Card>
            <strong>끝내지 않은 산책이 있어요</strong>
            <p className={styles.line}>
              {formatKm(activeWalk.distanceMeters)} km · {formatDuration(activeWalk.durationMs)}
            </p>
            {!canContinue && (
              <p className={styles.line}>
                이미 저장한 산책인지 확인하지 못해서 지금은 이어서 걸을 수 없어요. 화면을 다시 열어
                주세요.
              </p>
            )}
          </Card>
          <FinishProblemCard
            problem={walk.finishProblem}
            onSaveWithoutProfile={() => walk.finishSaved(activeWalk, true)}
          />
          <div className={styles.actions}>
            {canContinue && (
              <Button onClick={() => walk.continueSaved(activeWalk)}>이어서 걷기</Button>
            )}
            <button
              type="button"
              className={styles.secondary}
              onClick={() => walk.finishSaved(activeWalk)}
            >
              여기까지 저장하기
            </button>
          </div>
        </>
      )
    }
    return (
      <>
        {saved.status === 'unreadable' && <Card>이전에 걷던 기록은 읽지 못했어요.</Card>}
        <Card>산책한 거리와 길을 기록하려고 위치를 사용해요.</Card>
        <div className={styles.actions}>
          <Button onClick={walk.start}>산책 시작</Button>
          <button type="button" className={styles.secondary} onClick={onLeave}>
            홈으로
          </button>
        </div>
      </>
    )
  }

  return (
    <Screen title="산책하기">
      {walk.failure && <LocationHelp failure={walk.failure} />}
      {idleContent()}
    </Screen>
  )
}
