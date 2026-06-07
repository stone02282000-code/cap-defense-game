import type { ExamSubject, OfficialAnswerYear, OfficialSubjectAnswers } from './types'

const choiceSubjects = new Set<OfficialSubjectAnswers['subject']>([
  'chinese',
  'english-reading',
  'english-listening',
  'math',
  'social',
  'science',
])

export function getOfficialAnswerKey(
  answerYears: OfficialAnswerYear[],
  year: number,
  subject: ExamSubject,
): OfficialSubjectAnswers | undefined {
  if (!choiceSubjects.has(subject as OfficialSubjectAnswers['subject'])) return undefined

  return answerYears
    .find((answerYear) => answerYear.gregorianYear === year)
    ?.subjects.find((subjectAnswers) => subjectAnswers.subject === subject)
}

export function getOfficialAnswerText(answerYears: OfficialAnswerYear[], year: number, subject: ExamSubject): string {
  return getOfficialAnswerKey(answerYears, year, subject)?.answers.join(' ') ?? ''
}
