import { describe, expect, it } from 'vitest'
import { parseExamPage } from './examParser'

describe('parseExamPage', () => {
  it('extracts official exam resources and classifies subjects from an exam page', () => {
    const html = `
      <h1>115年國中教育會考題本及相關檔案</h1>
      <ul>
        <li><a href="https://drive.google.com/file/d/answer/view">參考答案</a></li>
        <li><a href="https://drive.google.com/file/d/info/view">試題說明</a></li>
        <li><a href="https://drive.google.com/file/d/chinese/view">國文科</a></li>
        <li><a href="https://drive.google.com/file/d/english-reading/view">英語（閱讀）</a></li>
        <li><a href="https://drive.google.com/file/d/english-listening/view">英語（聽力）</a></li>
        <li><a href="https://drive.google.com/file/d/math/view">數學科</a></li>
        <li><a href="https://drive.google.com/file/d/social/view">社會科</a></li>
        <li><a href="https://drive.google.com/file/d/science/view">自然科</a></li>
        <li><a href="https://drive.google.com/file/d/writing/view">寫作測驗</a></li>
      </ul>
    `

    const parsed = parseExamPage(html, {
      gregorianYear: 2026,
      rocYear: 115,
      officialPageUrl: 'https://cap.rcpet.edu.tw/exam/115/115exam.html',
    })

    expect(parsed.resources).toHaveLength(9)
    expect(parsed.resources.map((resource) => resource.subject)).toEqual([
      'answer',
      'info',
      'chinese',
      'english-reading',
      'english-listening',
      'math',
      'social',
      'science',
      'writing',
    ])
    expect(parsed.resources[0]).toMatchObject({
      label: '參考答案',
      type: 'answer',
      url: 'https://drive.google.com/file/d/answer/view',
    })
  })
})
