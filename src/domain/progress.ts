import { EXAM_YEARS, TRACKED_SUBJECTS } from './constants'
import type { ExamSubject, GameProgress, StudyAttempt, TowerProgress, YearProgress } from './types'

export function deriveGameProgress(attempts: StudyAttempt[]): GameProgress {
  const towers = TRACKED_SUBJECTS.map(({ subject, label }) => deriveTowerProgress(subject, label, attempts))
  const years = EXAM_YEARS.map((year) => deriveYearProgress(year, attempts))
  const confidenceTotal = attempts.reduce((sum, attempt) => sum + attempt.confidence, 0)

  return {
    towers,
    years,
    totalAttempts: attempts.length,
    averageConfidence: attempts.length === 0 ? 0 : round(confidenceTotal / attempts.length, 1),
  }
}

function deriveTowerProgress(subject: ExamSubject, label: string, attempts: StudyAttempt[]): TowerProgress {
  const subjectAttempts = attempts.filter((attempt) => attempt.subject === subject)
  const bestScoreRate = getBestScoreRate(subjectAttempts)

  return {
    subject,
    label,
    level: Math.min(5, Math.max(1, subjectAttempts.length)),
    attempts: subjectAttempts.length,
    bestScoreRate,
    upgraded: subjectAttempts.length >= 2,
  }
}

function deriveYearProgress(year: number, attempts: StudyAttempt[]): YearProgress {
  const yearAttempts = attempts.filter((attempt) => attempt.year === year)
  const bestScoreRate = getBestScoreRate(yearAttempts)
  const correctedCount = yearAttempts.filter((attempt) => attempt.corrected).length
  const latest = yearAttempts.at(-1)
  const needsReview =
    yearAttempts.length > 0 &&
    Boolean(latest && (!latest.corrected || latest.confidence <= 2 || bestScoreRate < 0.6))
  const confidenceAverage =
    yearAttempts.length === 0
      ? 0
      : yearAttempts.reduce((sum, attempt) => sum + attempt.confidence, 0) / yearAttempts.length
  const damage =
    yearAttempts.length * 15 +
    correctedCount * 5 +
    (!needsReview && confidenceAverage >= 3 ? 5 : 0) +
    (bestScoreRate >= 0.8 ? 10 : 0)
  const bossHp = clamp(100 - damage, 0, 100)

  return {
    year,
    attempts: yearAttempts.length,
    stars: getStarsFromDamage(100 - bossHp),
    bossHp,
    needsReview,
  }
}

function getBestScoreRate(attempts: StudyAttempt[]): number {
  if (attempts.length === 0) return 0
  const best = attempts.reduce((bestRate, attempt) => {
    if (attempt.maxScore <= 0) return bestRate
    return Math.max(bestRate, attempt.score / attempt.maxScore)
  }, 0)
  return round(best, 2)
}

function getStarsFromDamage(damage: number): number {
  if (damage >= 85) return 3
  if (damage >= 60) return 2
  if (damage >= 35) return 1
  return 0
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}
