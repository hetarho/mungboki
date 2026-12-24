import { Card } from '../../ui/Card.tsx'
import { Screen } from '../../ui/Screen.tsx'
import styles from './Dog.module.css'
import { DogForm } from './DogForm.tsx'
import type { DogFormDeps } from './useDogForm.ts'
import { useSavedDog } from './useSavedDog.ts'

export function MyDogScreen(deps: DogFormDeps) {
  const loaded = useSavedDog(deps.dogs)

  return (
    <Screen title="우리 강아지">
      {loaded &&
        (loaded.ok ? (
          <DogForm {...deps} saved={loaded.value} submitLabel="저장하기" />
        ) : (
          <Card>강아지 정보를 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</Card>
        ))}
      <p className={styles.note}>
        강아지 정보와 산책 기록은 이 휴대폰에만 저장돼요. 브라우저 데이터를 지우면 함께 사라져요.
      </p>
    </Screen>
  )
}
