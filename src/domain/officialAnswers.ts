import type { OfficialSubjectAnswers } from './types'

const subjectOrder: OfficialSubjectAnswers['subject'][] = [
  'chinese',
  'english-reading',
  'english-listening',
  'math',
  'social',
  'science',
]

const typicalDropOrder: OfficialSubjectAnswers['subject'][] = [
  'english-listening',
  'math',
  'english-reading',
  'chinese',
  'science',
  'social',
]

export function parseOfficialAnswerText(text: string): OfficialSubjectAnswers[] {
  const rows = extractAnswerRows(text)
  const answers = new Map<OfficialSubjectAnswers['subject'], string[]>()
  let activeSubjects = [...subjectOrder]

  for (const row of rows) {
    while (activeSubjects.length > row.answers.length) {
      activeSubjects = activeSubjects.filter((subject) => subject !== getNextSubjectToDrop(activeSubjects))
    }

    if (activeSubjects.length !== row.answers.length) continue

    row.answers.forEach((answer, index) => {
      const subject = activeSubjects[index]
      const subjectAnswers = answers.get(subject) ?? []
      subjectAnswers[row.questionNo - 1] = answer
      answers.set(subject, subjectAnswers)
    })
  }

  return subjectOrder
    .map((subject) => ({
      subject,
      answers: trimSparseAnswers(answers.get(subject) ?? []),
    }))
    .filter((subjectAnswers) => subjectAnswers.answers.length > 0)
}

function extractAnswerRows(text: string): Array<{ questionNo: number; answers: string[] }> {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .map((line) => {
      const match = line.match(/^(\d{1,2})\s+(.+)$/)
      if (!match) return null
      const answers = match[2]
        .split(/\s+/)
        .map((token) => token.trim().toUpperCase())
        .filter((token) => /^[A-D甲乙丙丁]$/.test(token))

      if (answers.length === 0) return null
      return {
        questionNo: Number(match[1]),
        answers,
      }
    })
    .filter((row): row is { questionNo: number; answers: string[] } => Boolean(row))
    .sort((a, b) => a.questionNo - b.questionNo)
}

function getNextSubjectToDrop(activeSubjects: OfficialSubjectAnswers['subject'][]): OfficialSubjectAnswers['subject'] {
  return typicalDropOrder.find((subject) => activeSubjects.includes(subject)) ?? activeSubjects.at(-1) ?? 'social'
}

function trimSparseAnswers(answers: string[]): string[] {
  const lastAnswerIndex = answers.findLastIndex(Boolean)
  if (lastAnswerIndex < 0) return []
  return answers.slice(0, lastAnswerIndex + 1)
}
