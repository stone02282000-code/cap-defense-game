import { describe, expect, it } from 'vitest'
import type { StudyAttempt } from './types'
import { deriveGameProgress } from './progress'

describe('deriveGameProgress', () => {
  it('upgrades towers from repeated attempts and never punishes a lower score', () => {
    const attempts: StudyAttempt[] = [
      {
        id: 'a1',
        year: 2017,
        subject: 'math',
        attemptNo: 1,
        date: '2026-06-08',
        score: 12,
        maxScore: 30,
        minutes: 70,
        confidence: 2,
        corrected: false,
        notes: '',
      },
      {
        id: 'a2',
        year: 2017,
        subject: 'math',
        attemptNo: 2,
        date: '2026-06-15',
        score: 20,
        maxScore: 30,
        minutes: 65,
        confidence: 4,
        corrected: true,
        notes: '',
      },
      {
        id: 'a3',
        year: 2017,
        subject: 'math',
        attemptNo: 3,
        date: '2026-06-18',
        score: 18,
        maxScore: 30,
        minutes: 62,
        confidence: 3,
        corrected: true,
        notes: '',
      },
    ]

    const progress = deriveGameProgress(attempts)
    const mathTower = progress.towers.find((tower) => tower.subject === 'math')
    const year = progress.years.find((item) => item.year === 2017)

    expect(mathTower).toMatchObject({
      level: 3,
      bestScoreRate: 0.67,
      upgraded: true,
    })
    expect(year).toMatchObject({
      year: 2017,
      attempts: 3,
      stars: 2,
      bossHp: 40,
      needsReview: false,
    })
  })

  it('marks weak review without lowering the best score when a later attempt drops', () => {
    const attempts: StudyAttempt[] = [
      {
        id: 'a1',
        year: 2018,
        subject: 'science',
        attemptNo: 1,
        date: '2026-07-01',
        score: 24,
        maxScore: 30,
        minutes: 70,
        confidence: 4,
        corrected: true,
        notes: '',
      },
      {
        id: 'a2',
        year: 2018,
        subject: 'science',
        attemptNo: 2,
        date: '2026-07-10',
        score: 15,
        maxScore: 30,
        minutes: 75,
        confidence: 2,
        corrected: false,
        notes: '',
      },
    ]

    const progress = deriveGameProgress(attempts)
    const scienceTower = progress.towers.find((tower) => tower.subject === 'science')
    const year = progress.years.find((item) => item.year === 2018)

    expect(scienceTower?.bestScoreRate).toBe(0.8)
    expect(year?.needsReview).toBe(true)
    expect(year?.bossHp).toBe(55)
  })
})
