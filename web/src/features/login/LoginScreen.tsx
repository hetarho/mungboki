import { Artwork } from '../../ui/Artwork.tsx'
import { Button } from '../../ui/Button.tsx'
import styles from './LoginScreen.module.css'

export function LoginScreen({ onSignIn }: { onSignIn: () => void }) {
  return (
    <main className={styles.screen}>
      <div className={styles.logo}>
        <Artwork name="logo" label="멍보기" />
      </div>
      <h1 className={styles.line}>오늘도 같이 걸어요</h1>
      <Button onClick={onSignIn}>로그인</Button>
      <div className={styles.dog}>
        <Artwork name="dogWalking" label="산책하는 강아지 그림" />
      </div>
    </main>
  )
}
