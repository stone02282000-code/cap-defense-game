import type { ExamSubject } from './types'

export const EXAM_YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]

export const ROC_YEAR_BY_GREGORIAN = new Map(EXAM_YEARS.map((year) => [year, year - 1911]))

export const TRACKED_SUBJECTS: Array<{ subject: ExamSubject; label: string; shortLabel: string }> = [
  { subject: 'chinese', label: '國文', shortLabel: '國' },
  { subject: 'english-reading', label: '英閱', shortLabel: '閱' },
  { subject: 'english-listening', label: '英聽', shortLabel: '聽' },
  { subject: 'math', label: '數學', shortLabel: '數' },
  { subject: 'social', label: '社會', shortLabel: '社' },
  { subject: 'science', label: '自然', shortLabel: '自' },
  { subject: 'writing', label: '寫作', shortLabel: '寫' },
]

export const RESOURCE_LABELS: Record<ExamSubject, string> = {
  chinese: '國文',
  'english-reading': '英語閱讀',
  'english-listening': '英語聽力',
  math: '數學',
  social: '社會',
  science: '自然',
  writing: '寫作',
  answer: '參考答案',
  info: '試題說明',
  levels: '等級對照',
  sample: '樣卷',
  other: '其他',
}
