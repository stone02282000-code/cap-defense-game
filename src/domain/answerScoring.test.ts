import { describe, expect, it } from 'vitest'
import { calculateAnswerScore, calculateSpentMinutes, isWithinStandardTime, tokenizeAnswers } from './answerScoring'

describe('answer scoring', () => {
  it('tokenizes compact and separated choice answers into comparable answers', () => {
    expect(tokenizeAnswers('ABCD')).toEqual(['A', 'B', 'C', 'D'])
    expect(tokenizeAnswers('A B C D')).toEqual(['A', 'B', 'C', 'D'])
    expect(tokenizeAnswers('1.A 2.B 3.C 4.D')).toEqual(['A', 'B', 'C', 'D'])
  })

  it('calculates score from pasted answer key and student answers', () => {
    const result = calculateAnswerScore('A B C D', 'A C C D')

    expect(result).toMatchObject({
      score: 3,
      maxScore: 4,
      correct: 3,
      wrong: 1,
      missing: 0,
      extra: 0,
    })
    expect(result.items[1]).toMatchObject({
      index: 2,
      expected: 'B',
      actual: 'C',
      correct: false,
    })
  })

  it('counts missing and extra answers without giving extra credit', () => {
    const result = calculateAnswerScore('A B C D', 'A B C D A')

    expect(result.score).toBe(4)
    expect(result.maxScore).toBe(4)
    expect(result.extra).toBe(1)

    const missing = calculateAnswerScore('A B C D', 'A B')
    expect(missing.score).toBe(2)
    expect(missing.missing).toBe(2)
  })
})

describe('time tracking', () => {
  it('calculates elapsed minutes from start and end times', () => {
    expect(calculateSpentMinutes('13:15', '14:25')).toBe(70)
    expect(calculateSpentMinutes('23:50', '00:10')).toBe(20)
  })

  it('checks whether a run is within standard time', () => {
    expect(isWithinStandardTime(70, 70)).toBe(true)
    expect(isWithinStandardTime(71, 70)).toBe(false)
  })
})
