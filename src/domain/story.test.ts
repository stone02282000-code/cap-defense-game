import { describe, expect, it } from 'vitest'
import { getHeroState, getStoryChapter, STORY_CHAPTERS } from './story'
import type { StudyAttempt } from './types'

describe('story campaign', () => {
  it('provides a blocky adventure chapter and monster for every exam year', () => {
    const years = STORY_CHAPTERS.map((chapter) => chapter.year)
    const monsters = STORY_CHAPTERS.map((chapter) => chapter.monster.name)

    expect(years).toEqual([2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026])
    expect(monsters).toContain('粗心火怪')
    expect(STORY_CHAPTERS[0]).toMatchObject({
      title: '第一章：失落的考古門',
      monster: {
        role: 'careless',
        shape: 'block-beast',
      },
    })
  })

  it('selects a chapter for the current year and marks whether it is cleared', () => {
    const attempts: StudyAttempt[] = [
      {
        id: 'a1',
        year: 2017,
        subject: 'chinese',
        attemptNo: 1,
        date: '2026-06-08',
        score: 22,
        maxScore: 30,
        minutes: 60,
        confidence: 4,
        corrected: true,
        notes: '',
      },
    ]

    const chapter = getStoryChapter(2017, attempts)

    expect(chapter.year).toBe(2017)
    expect(chapter.cleared).toBe(true)
    expect(chapter.heroLine).toContain('修復')
    expect(chapter.monsterLine).toContain('粗心')
  })

  it('levels the protagonist from study attempts and confidence', () => {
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
        score: 22,
        maxScore: 30,
        minutes: 64,
        confidence: 4,
        corrected: true,
        notes: '',
      },
      {
        id: 'a3',
        year: 2018,
        subject: 'science',
        attemptNo: 1,
        date: '2026-07-01',
        score: 24,
        maxScore: 30,
        minutes: 68,
        confidence: 5,
        corrected: true,
        notes: '',
      },
    ]

    const hero = getHeroState(attempts)

    expect(hero).toMatchObject({
      name: '星曜守衛',
      level: 4,
      courage: 7,
      style: 'block-adventurer',
    })
  })
})
