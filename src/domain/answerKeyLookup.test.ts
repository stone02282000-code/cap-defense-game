import { describe, expect, it } from 'vitest'
import { getOfficialAnswerKey, getOfficialAnswerText } from './answerKeyLookup'
import type { OfficialAnswerYear } from './types'

const answerYears: OfficialAnswerYear[] = [
  {
    gregorianYear: 2017,
    rocYear: 106,
    officialAnswerUrl: 'https://example.test/106-answer.pdf',
    subjects: [
      { subject: 'math', answers: ['A', 'C', 'D'] },
      { subject: 'chinese', answers: ['B', 'B'] },
    ],
  },
]

describe('official answer key lookup', () => {
  it('finds a subject answer key by exam year and subject', () => {
    expect(getOfficialAnswerKey(answerYears, 2017, 'math')).toEqual({
      subject: 'math',
      answers: ['A', 'C', 'D'],
    })
  })

  it('returns joined answer text for automatic scoring', () => {
    expect(getOfficialAnswerText(answerYears, 2017, 'math')).toBe('A C D')
  })

  it('returns undefined when the selected subject has no official choice key', () => {
    expect(getOfficialAnswerKey(answerYears, 2017, 'writing')).toBeUndefined()
    expect(getOfficialAnswerText(answerYears, 2026, 'math')).toBe('')
  })
})
