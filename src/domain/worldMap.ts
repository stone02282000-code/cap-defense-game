import type { GameProgress } from './types'

export interface WorldMapState {
  totalStars: number
  maxStars: number
  visitedYears: number[]
  finalBossShield: number
  finalBossUnlocked: boolean
}

export function deriveWorldMapState(progress: Pick<GameProgress, 'years'>): WorldMapState {
  const maxStars = progress.years.length * 3
  const totalStars = progress.years.reduce((sum, year) => sum + year.stars, 0)
  const visitedYears = progress.years.filter((year) => year.attempts > 0).map((year) => year.year)
  const finalBossShield = Math.max(0, Math.round(100 - (totalStars / maxStars) * 100))
  const finalBossUnlocked = visitedYears.length === progress.years.length && totalStars >= 20

  return {
    totalStars,
    maxStars,
    visitedYears,
    finalBossShield,
    finalBossUnlocked,
  }
}
