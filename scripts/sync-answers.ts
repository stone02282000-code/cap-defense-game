import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PDFParse } from 'pdf-parse'
import { parseOfficialAnswerText } from '../src/domain/officialAnswers.ts'
import type { ExamYear, OfficialAnswerYear } from '../src/domain/types.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA_DIR = path.join(ROOT, 'data')
const EXAMS_FILE = path.join(DATA_DIR, 'exams.json')
const OUTPUT_FILE = path.join(DATA_DIR, 'answer-keys.json')

async function main() {
  const exams = JSON.parse(await readFile(EXAMS_FILE, 'utf8')) as ExamYear[]
  const answerYears: OfficialAnswerYear[] = []

  for (const exam of exams) {
    const answerResource = exam.resources.find((resource) => resource.type === 'answer')
    if (!answerResource) {
      console.warn(`${exam.gregorianYear}: missing official answer resource`)
      continue
    }

    const pdf = await downloadOfficialPdf(answerResource.url)
    const parser = new PDFParse({ data: pdf })
    const result = await parser.getText()
    await parser.destroy()
    const subjects = parseOfficialAnswerText(result.text)

    answerYears.push({
      gregorianYear: exam.gregorianYear,
      rocYear: exam.rocYear,
      officialAnswerUrl: answerResource.url,
      subjects,
    })

    console.log(
      `${exam.gregorianYear}: ${subjects
        .map((subject) => `${subject.subject}:${subject.answers.length}`)
        .join(', ')}`,
    )
  }

  await mkdir(DATA_DIR, { recursive: true })
  const temporaryFile = `${OUTPUT_FILE}.tmp`
  await writeFile(temporaryFile, `${JSON.stringify(answerYears, null, 2)}\n`, 'utf8')
  await rename(temporaryFile, OUTPUT_FILE)
  console.log(`Wrote ${OUTPUT_FILE}`)
}

async function downloadOfficialPdf(url: string): Promise<Uint8Array> {
  const downloadUrl = toGoogleDriveDownloadUrl(url)
  const response = await fetch(downloadUrl)
  if (!response.ok) {
    throw new Error(`Failed to download ${url}: ${response.status} ${response.statusText}`)
  }

  const bytes = new Uint8Array(await response.arrayBuffer())
  if (!isPdf(bytes)) {
    throw new Error(`Downloaded resource is not a PDF: ${url}`)
  }
  return bytes
}

function toGoogleDriveDownloadUrl(url: string): string {
  const fileId = url.match(/\/file\/d\/([^/]+)/)?.[1] ?? new URL(url).searchParams.get('id')
  return fileId ? `https://drive.google.com/uc?export=download&id=${fileId}` : url
}

function isPdf(bytes: Uint8Array): boolean {
  return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
