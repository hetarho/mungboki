import { Card } from '../../ui/Card.tsx'
import { Screen } from '../../ui/Screen.tsx'

export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <Screen title={title}>
      <Card>준비하고 있어요.</Card>
    </Screen>
  )
}
