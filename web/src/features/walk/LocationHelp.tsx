import type { PositionFailure } from '../../domain/walk/positionSource.ts'
import { Artwork } from '../../ui/Artwork.tsx'
import { Card } from '../../ui/Card.tsx'
import styles from './WalkingScreen.module.css'

const HELP: Record<PositionFailure, { title: string; steps: string[] }> = {
  denied: {
    title: '위치 권한이 꺼져 있어요',
    steps: [
      '아이폰: 설정 > 개인정보 보호 및 보안 > 위치 서비스 > Safari 웹사이트에서 ‘앱을 사용하는 동안’을 골라 주세요.',
      '안드로이드 Chrome: 주소창 왼쪽 아이콘 > 권한 > 위치를 ‘허용’으로 바꿔 주세요.',
      '바꾼 다음 화면을 새로 고치고 다시 눌러 주세요.',
    ],
  },
  unsupported: {
    title: '이 브라우저에서는 위치를 쓸 수 없어요',
    steps: ['아이폰은 Safari, 안드로이드는 Chrome에서 https 주소로 열고 위치를 허용해 주세요.'],
  },
  unavailable: {
    title: '지금은 위치를 찾을 수 없어요',
    steps: ['휴대폰의 위치 서비스를 켜고, 하늘이 보이는 곳에서 다시 눌러 주세요.'],
  },
}

export function LocationHelp({ failure }: { failure: PositionFailure }) {
  const { title, steps } = HELP[failure]
  return (
    <Card highlighted>
      <div role="alert" className={styles.locationHelp}>
        <Artwork name="locationHelp" className={styles.walkArtwork} />
        <strong>{title}</strong>
        {steps.length > 1 ? (
          <ol className={styles.helpSteps}>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        ) : (
          <p className={styles.line}>{steps[0]}</p>
        )}
      </div>
    </Card>
  )
}
