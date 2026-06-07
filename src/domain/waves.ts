import { TRACKED_SUBJECTS } from './constants'
import type { ExamSubject } from './types'

export interface SubjectWave {
  subject: ExamSubject
  label: string
  shortLabel: string
  waveNo: number
  totalWaves: number
}

export function getSubjectWave(subject: ExamSubject): SubjectWave | undefined {
  const index = TRACKED_SUBJECTS.findIndex((item) => item.subject === subject)
  if (index < 0) return undefined

  return {
    ...TRACKED_SUBJECTS[index],
    waveNo: index + 1,
    totalWaves: TRACKED_SUBJECTS.length,
  }
}

export function getSubjectWaveLabel(subject: ExamSubject): string {
  const wave = getSubjectWave(subject)
  return wave ? `第 ${wave.waveNo} 波 / ${wave.totalWaves} 波` : '波次未設定'
}
