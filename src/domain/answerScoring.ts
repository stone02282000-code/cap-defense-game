export interface AnswerScoreItem {
  index: number
  expected: string
  actual: string
  correct: boolean
}

export interface AnswerScoreResult {
  score: number
  maxScore: number
  correct: number
  wrong: number
  missing: number
  extra: number
  items: AnswerScoreItem[]
}

const tokenSeparator = /[\s,，、;；|/]+/

export function tokenizeAnswers(input: string): string[] {
  const normalized = input.normalize('NFKC').toUpperCase().trim()
  if (!normalized) return []

  const separated = normalized
    .split(tokenSeparator)
    .map(cleanAnswerToken)
    .filter(Boolean)

  if (separated.length > 1) {
    return separated.flatMap(splitLongToken)
  }

  const compact = cleanAnswerToken(normalized.replace(tokenSeparator, ''))
  return splitLongToken(compact)
}

export function calculateAnswerScore(answerKey: string, studentAnswers: string): AnswerScoreResult {
  const expected = tokenizeAnswers(answerKey)
  const actual = tokenizeAnswers(studentAnswers)
  const items = expected.map<AnswerScoreItem>((answer, index) => {
    const studentAnswer = actual[index] ?? ''
    return {
      index: index + 1,
      expected: answer,
      actual: studentAnswer,
      correct: answer === studentAnswer,
    }
  })
  const correct = items.filter((item) => item.correct).length
  const missing = items.filter((item) => !item.actual).length
  const extra = Math.max(0, actual.length - expected.length)

  return {
    score: correct,
    maxScore: expected.length,
    correct,
    wrong: expected.length - correct - missing,
    missing,
    extra,
    items,
  }
}

export function calculateSpentMinutes(startTime: string, endTime: string): number | null {
  const start = parseClockMinutes(startTime)
  const end = parseClockMinutes(endTime)
  if (start === null || end === null) return null
  return end >= start ? end - start : end + 24 * 60 - start
}

export function isWithinStandardTime(spentMinutes: number, standardMinutes: number): boolean {
  return spentMinutes <= standardMinutes
}

function cleanAnswerToken(token: string): string {
  return token
    .replace(/^\d+[.:：)、)-]?/, '')
    .replace(/[^A-Z0-9甲乙丙丁是非○OX]/g, '')
}

function splitLongToken(token: string): string[] {
  if (!token) return []
  if (token.length <= 2 && !/^[A-D甲乙丙丁OX○]{2}$/.test(token)) return [token]
  return Array.from(token)
}

function parseClockMinutes(value: string): number | null {
  const match = value.match(/^(\d{1,2}):(\d{2})$/)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}
