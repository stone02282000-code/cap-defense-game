import { describe, expect, it } from 'vitest'
import { parseOfficialAnswerText } from './officialAnswers'

describe('parseOfficialAnswerText', () => {
  it('parses CAP answer tables whose blank cells disappear in PDF text extraction', () => {
    const text = `
      國文 英語 數學 社會 自然
      閱讀 聽力
      1 B B A C B B
      2 D B C A A A
      21 C C C B B A
      22 A C A D B
      26 A A D B A
      27 B C D C
      41 A C C D
      42 B D B
      48 B C C
      49 B A
      54 B B
      55 C
      63 B
    `

    const parsed = parseOfficialAnswerText(text)

    expect(parsed.find((item) => item.subject === 'english-listening')?.answers).toHaveLength(21)
    expect(parsed.find((item) => item.subject === 'math')?.answers).toHaveLength(26)
    expect(parsed.find((item) => item.subject === 'english-reading')?.answers).toHaveLength(41)
    expect(parsed.find((item) => item.subject === 'chinese')?.answers).toHaveLength(48)
    expect(parsed.find((item) => item.subject === 'science')?.answers).toHaveLength(54)
    expect(parsed.find((item) => item.subject === 'social')?.answers).toHaveLength(63)
    expect(parsed.find((item) => item.subject === 'math')?.answers[0]).toBe('C')
    expect(parsed.find((item) => item.subject === 'social')?.answers.at(-1)).toBe('B')
  })
})
