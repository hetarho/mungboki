import { dailyGoalMetersOf, type DogRepository } from '../../domain/dog.ts'

export async function loadDailyGoalMeters(dogs: DogRepository): Promise<number> {
  return dailyGoalMetersOf(await dogs.load())
}
