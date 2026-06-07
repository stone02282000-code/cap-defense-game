import type { ExamResource, ExamResourceType, ExamSubject, ExamYear } from './types'

interface ExamPageMeta {
  gregorianYear: number
  rocYear: number
  officialPageUrl: string
}

export function parseExamPage(html: string, meta: ExamPageMeta): ExamYear {
  const resources = extractAnchors(html)
    .map((anchor) => toResource(anchor, meta.officialPageUrl))
    .filter((resource): resource is ExamResource => Boolean(resource))

  return {
    gregorianYear: meta.gregorianYear,
    rocYear: meta.rocYear,
    officialPageUrl: meta.officialPageUrl,
    resources,
  }
}

function extractAnchors(html: string): Array<{ href: string; label: string }> {
  const anchors: Array<{ href: string; label: string }> = []
  const anchorPattern = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi
  let match: RegExpExecArray | null

  while ((match = anchorPattern.exec(html)) !== null) {
    const href = decodeHtml(match[1].trim())
    const label = decodeHtml(stripTags(match[2]).replace(/\s+/g, ' ').trim())
    anchors.push({ href, label })
  }

  return anchors
}

function toResource(anchor: { href: string; label: string }, pageUrl: string): ExamResource | null {
  if (!isExamResourceUrl(anchor.href) || anchor.label.length === 0) return null
  const subject = classifySubject(anchor.label)

  return {
    subject,
    type: classifyType(anchor.label, subject),
    label: anchor.label,
    url: resolveUrl(anchor.href, pageUrl),
  }
}

function isExamResourceUrl(href: string): boolean {
  return href.includes('drive.google.com') || href.toLowerCase().includes('.pdf')
}

function classifySubject(label: string): ExamSubject {
  if (label.includes('參考答案')) return 'answer'
  if (label.includes('試題說明') || label.includes('說明')) return 'info'
  if (label.includes('等級') || label.includes('對照')) return 'levels'
  if (label.includes('樣卷')) return 'sample'
  if (label.includes('國文')) return 'chinese'
  if (label.includes('英語') && label.includes('閱讀')) return 'english-reading'
  if (label.includes('英語') && label.includes('聽力')) return 'english-listening'
  if (label.includes('數學')) return 'math'
  if (label.includes('社會')) return 'social'
  if (label.includes('自然')) return 'science'
  if (label.includes('寫作')) return 'writing'
  return 'other'
}

function classifyType(label: string, subject: ExamSubject): ExamResourceType {
  if (subject === 'answer') return 'answer'
  if (subject === 'info') return 'info'
  if (subject === 'levels') return 'level-table'
  if (subject === 'sample') return 'sample'
  if (label.includes('樣卷')) return 'sample'
  if (subject === 'other') return 'other'
  return 'question'
}

function resolveUrl(href: string, pageUrl: string): string {
  try {
    return new URL(href, pageUrl).toString()
  } catch {
    return href
  }
}

function stripTags(value: string): string {
  return value.replace(/<[^>]*>/g, '')
}

function decodeHtml(value: string): string {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
}
