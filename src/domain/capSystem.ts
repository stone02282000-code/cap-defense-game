import type { ExamSubject } from './types'

export interface CapSubjectRule {
  subject: Extract<
    ExamSubject,
    'chinese' | 'english-reading' | 'english-listening' | 'math' | 'social' | 'science' | 'writing'
  >
  label: string
  type: string
  questionRange: string
  minutes: number
  defaultMaxScore: number
}

export const CAP_2026_SUBJECT_RULES: CapSubjectRule[] = [
  {
    subject: 'chinese',
    label: '國文',
    type: '4 選 1 選擇題',
    questionRange: '38-46 題',
    minutes: 70,
    defaultMaxScore: 46,
  },
  {
    subject: 'english-reading',
    label: '英語閱讀',
    type: '4 選 1 選擇題',
    questionRange: '40-45 題',
    minutes: 60,
    defaultMaxScore: 45,
  },
  {
    subject: 'english-listening',
    label: '英語聽力',
    type: '3 選 1 選擇題',
    questionRange: '20-30 題',
    minutes: 25,
    defaultMaxScore: 30,
  },
  {
    subject: 'math',
    label: '數學',
    type: '4 選 1 選擇題 + 非選擇題',
    questionRange: '選擇 23-28 題；非選 2-3 題',
    minutes: 80,
    defaultMaxScore: 30,
  },
  {
    subject: 'social',
    label: '社會',
    type: '4 選 1 選擇題',
    questionRange: '50-60 題',
    minutes: 70,
    defaultMaxScore: 60,
  },
  {
    subject: 'science',
    label: '自然',
    type: '4 選 1 選擇題',
    questionRange: '45-55 題',
    minutes: 70,
    defaultMaxScore: 55,
  },
  {
    subject: 'writing',
    label: '寫作',
    type: '引導寫作',
    questionRange: '1 題',
    minutes: 50,
    defaultMaxScore: 6,
  },
]

export function getSubjectRule(subject: ExamSubject): CapSubjectRule | undefined {
  return CAP_2026_SUBJECT_RULES.find((rule) => rule.subject === subject)
}
