import type { DogRepository } from '../../domain/dog.ts'
import { DOG_CONFIG } from '../../domain/dogConfig.ts'

/** The daily goal in force now. Without a readable profile the default applies (DOG-2). */
export async function loadDailyGoalMeters(dogs: DogRepository): Promise<number> {
  const dog = await dogs.load()
  const goalKm = dog.ok && dog.value ? dog.value.dailyGoalKm : DOG_CONFIG.goalDefaultKm
  return goalKm * 1000
}
