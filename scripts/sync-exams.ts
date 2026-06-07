import { mkdir, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EXAM_YEARS, ROC_YEAR_BY_GREGORIAN } from '../src/domain/constants.ts'
import { parseExamPage } from '../src/domain/examParser.ts'
import type { ExamYear } from '../src/domain/types.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA_DIR = path.join(ROOT, 'data')
const OUTPUT_FILE = path.join(DATA_DIR, 'exams.json')
const BASE_URL = 'https://cap.rcpet.edu.tw'

async function main() {
  const exams: ExamYear[] = []

  for (const gregorianYear of EXAM_YEARS) {
    const rocYear = ROC_YEAR_BY_GREGORIAN.get(gregorianYear)
    if (!rocYear) throw new Error(`Missing ROC year for ${gregorianYear}`)

    const officialPageUrl = `${BASE_URL}/exam/${rocYear}/${rocYear}exam.html`
    const response = await fetch(officialPageUrl)
    if (!response.ok) {
      throw new Error(`Failed to fetch ${officialPageUrl}: ${response.status} ${response.statusText}`)
    }

    const html = await response.text()
    const parsed = parseExamPage(html, {
      gregorianYear,
      rocYear,
      officialPageUrl,
    })
    exams.push(parsed)
    console.log(`${gregorianYear} (${rocYear}) resources: ${parsed.resources.length}`)
  }

  await mkdir(DATA_DIR, { recursive: true })
  const temporaryFile = `${OUTPUT_FILE}.tmp`
  await writeFile(temporaryFile, `${JSON.stringify(exams, null, 2)}\n`, 'utf8')
  await rename(temporaryFile, OUTPUT_FILE)
  console.log(`Wrote ${OUTPUT_FILE}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
