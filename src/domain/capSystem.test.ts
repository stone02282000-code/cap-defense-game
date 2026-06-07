import { describe, expect, it } from 'vitest'
import { CAP_2026_SUBJECT_RULES, getSubjectRule } from './capSystem'

describe('CAP 2026 subject rules', () => {
  it('tracks the 115-year exam structure as the gameplay baseline', () => {
    expect(CAP_2026_SUBJECT_RULES.map((rule) => rule.subject)).toEqual([
      'chinese',
      'english-reading',
      'english-listening',
      'math',
      'social',
      'science',
      'writing',
    ])

    expect(getSubjectRule('english-listening')).toMatchObject({
      type: '3 選 1 選擇題',
      minutes: 25,
      defaultMaxScore: 30,
    })
    expect(getSubjectRule('math')?.type).toContain('非選擇題')
    expect(getSubjectRule('writing')).toMatchObject({
      type: '引導寫作',
      questionRange: '1 題',
      defaultMaxScore: 6,
    })
  })
})
