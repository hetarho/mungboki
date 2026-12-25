import { useRef, useState, type FormEvent } from 'react'
import { Artwork } from '../../ui/Artwork.tsx'
import { Button } from '../../ui/Button.tsx'
import styles from './LoginScreen.module.css'

const MISSING_MESSAGES = {
  id: '아이디를 적어 주세요.',
  password: '비밀번호를 적어 주세요.',
}

/** What is typed stays in this screen: `onSignIn` takes nothing (AUTH-7). */
export function LoginScreen({ onSignIn }: { onSignIn: () => void }) {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [missing, setMissing] = useState<keyof typeof MISSING_MESSAGES>()
  const idInput = useRef<HTMLInputElement>(null)
  const passwordInput = useRef<HTMLInputElement>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    const empty = !id.trim() ? 'id' : !password ? 'password' : undefined
    setMissing(empty)
    if (empty) (empty === 'id' ? idInput : passwordInput).current?.focus()
    else onSignIn()
  }

  function edit(set: (value: string) => void, value: string) {
    set(value)
    setMissing(undefined)
  }

  return (
    <main className={styles.screen}>
      <div className={styles.logo}>
        <Artwork name="logo" label="멍보기" />
      </div>
      <h1 className={styles.line}>오늘도 같이 걸어요</h1>
      {/* The inputs have no `name`, so no native submit can put the text into the address. */}
      <form className={styles.form} noValidate onSubmit={submit}>
        <label className={styles.field}>
          아이디
          <input
            ref={idInput}
            className={styles.input}
            type="text"
            placeholder="아이디를 적어 주세요"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={id}
            onChange={(event) => edit(setId, event.target.value)}
          />
        </label>
        <label className={styles.field}>
          비밀번호
          <input
            ref={passwordInput}
            className={styles.input}
            type="password"
            placeholder="아무 글자나 적어도 돼요"
            autoComplete="off"
            enterKeyHint="go"
            value={password}
            onChange={(event) => edit(setPassword, event.target.value)}
          />
        </label>
        {missing && (
          <p className={styles.message} role="alert">
            {MISSING_MESSAGES[missing]}
          </p>
        )}
        <Button type="submit">로그인</Button>
      </form>
    </main>
  )
}
