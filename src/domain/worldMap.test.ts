import { describe, expect, it } from 'vitest'
import type { GameProgress } from './types'
import { deriveWorldMapState } from './worldMap'

const baseProgress: GameProgress = {
  towers: [],
  years: [
    { year: 2017, attempts: 2, stars: 2, bossHp: 35, needsReview: false },
    { year: 2018, attempts: 0, stars: 0, bossHp: 100, needsReview: false },
    { year: 2019, attempts: 0, stars: 0, bossHp: 100, needsReview: false },
    { year: 2020, attempts: 0, stars: 0, bossHp: 100, needsReview: false },
    { year: 2021, attempts: 0, stars: 0, bossHp: 100, needsReview: false },
    { year: 2022, attempts: 0, stars: 0, bossHp: 100, needsReview: false },
    { year: 2023, attempts: 0, stars: 0, bossHp: 100, needsReview: false },
    { year: 2024, attempts: 0, stars: 0, bossHp: 100, needsReview: false },
    { year: 2025, attempts: 0, stars: 0, bossHp: 100, needsReview: false },
    { year: 2026, attempts: 3, stars: 3, bossHp: 0, needsReview: false },
  ],
  totalAttempts: 5,
  averageConfidence: 4,
}

describe('deriveWorldMapState', () => {
  it('records visited years and keeps the final boss locked until the world is broadly cleared', () => {
    const state = deriveWorldMapState(baseProgress)

    expect(state.visitedYears).toEqual([2017, 2026])
    expect(state.totalStars).toBe(5)
    expect(state.finalBossShield).toBe(83)
    expect(state.finalBossUnlocked).toBe(false)
  })

  it('unlocks the final boss when all years have clear records and enough stars', () => {
    const fullProgress: GameProgress = {
      ...baseProgress,
      years: baseProgress.years.map((year) => ({ ...year, attempts: 2, stars: 3, bossHp: 0 })),
      totalAttempts: 20,
    }

    const state = deriveWorldMapState(fullProgress)

    expect(state.visitedYears).toHaveLength(10)
    expect(state.totalStars).toBe(30)
    expect(state.finalBossShield).toBe(0)
    expect(state.finalBossUnlocked).toBe(true)
  })
})
