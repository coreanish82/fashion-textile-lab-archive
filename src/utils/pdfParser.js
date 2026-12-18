import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

/**
 * 브라우저에서 직접 PDF 앞부분(최대 3페이지)의 텍스트를 추출합니다.
 * (Firebase Storage 없이 무료 Spark 요금제에서 100% 동작)
 */
export async function extractTextFromPdf(file, maxPages = 3) {
  const arrayBuffer = await file.arrayBuffer()
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer })
  const pdf = await loadingTask.promise

  const numPages = Math.min(pdf.numPages, maxPages)
  const pageTexts = []

  for (let pageNum = 1; pageNum <= numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum)
    const content = await page.getTextContent()

    // 줄바꿈 감지를 위해 y 좌표 변화로 줄 단위 결합
    const lines = []
    let currentLine = []
    let lastY = null

    for (const item of content.items) {
      if (!('str' in item)) continue
      const text = item.str
      const y = item.transform ? Math.round(item.transform[5]) : null

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        const joined = currentLine.join(' ').replace(/\s+/g, ' ').trim()
        if (joined) lines.push(joined)
        currentLine = []
      }
      if (text.trim()) {
        currentLine.push(text.trim())
      }
      if (y !== null) lastY = y
    }

    const tail = currentLine.join(' ').replace(/\s+/g, ' ').trim()
    if (tail) lines.push(tail)

    pageTexts.push(lines.join('\n'))
  }

  return {
    text: pageTexts.join('\n\n'),
    pageCount: pdf.numPages,
  }
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'were', 'was', 'are',
  'have', 'has', 'had', 'using', 'based', 'study', 'paper', 'results', 'showed',
  'between', 'their', 'into', 'also', 'which', 'than', 'more', 'been', 'such',
  'can', 'may', 'will', 'our', 'we', 'abstract', 'keywords', 'introduction',
  'method', 'methods', 'conclusion', 'analysis', 'effect', 'effects', 'properties',
  '연구', '본', '및', '등', '대한', '통해', '위해', '결과', '분석', '활용한',
  '초록', '요약', '키워드', '주제어', '서론', '결론', '방법', '논문', '있다', '하였다',
])

/**
 * PDF 원문 텍스트에서 제목, 저자, 학술지/연도, 초록, 키워드를 규칙 기반으로 추출합니다.
 */
export function extractPaperMetadataLocally(rawText, fileName = '') {
  const cleanText = (rawText || '').replace(/\r/g, '').trim()
  const lines = cleanText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  // 1. 연도 추출 (1990~2039)
  const yearMatch =
    cleanText.match(/\b(20[0-3]\d|199\d)\b/) ||
    fileName.match(/(20[0-3]\d|199\d)/)
  const year = yearMatch ? yearMatch[1] : new Date().getFullYear().toString()

  // 2. 제목 추출 (머리글/DOI/ISSN 제외하고 첫 의미 있는 긴 줄)
  const headerNoise = /^(doi:|http|www\.|issn|vol\.|volume|journal of|received|accepted|copyright|©|page \d|\d+$|article|original|research paper)/i
  let titleIndex = lines.findIndex(
    (line) => line.length >= 10 && !headerNoise.test(line),
  )
  if (titleIndex === -1) titleIndex = 0

  let title = lines[titleIndex] || fileName.replace(/\.pdf$/i, '')
  // 제목이 두 줄에 걸쳐 있을 경우 합치기
  if (
    lines[titleIndex + 1] &&
    lines[titleIndex + 1].length >= 12 &&
    lines[titleIndex + 1].length <= 120 &&
    !/^(abstract|초록|요약|keywords|주제어|1\.|introduction)/i.test(
      lines[titleIndex + 1],
    ) &&
    !/[@*]/.test(lines[titleIndex + 1]) &&
    title.length < 75
  ) {
    // 다음 줄이 저자 이름 패턴(쉼표로 짧은 이름 나열)이 아닐 때만 합침
    const commaParts = lines[titleIndex + 1].split(',')
    const looksLikeAuthors =
      commaParts.length >= 2 &&
      commaParts.every((p) => p.trim().length <= 28)
    if (!looksLikeAuthors) {
      title = `${title} ${lines[titleIndex + 1]}`
      titleIndex += 1
    }
  }

  // 3. 저자 추출 (제목 바로 다음 1~3줄 중 이메일/소속/Abstract 이전)
  let authors = ''
  for (let i = titleIndex + 1; i < Math.min(lines.length, titleIndex + 6); i += 1) {
    const candidate = lines[i]
    if (/^(abstract|초록|요약|keywords|주제어|1\.|introduction)/i.test(candidate)) {
      break
    }
    if (
      candidate.length >= 2 &&
      candidate.length <= 140 &&
      !/(university|department|college|institute|학과|대학교|연구소|correspondence|e-mail|@)/i.test(
        candidate,
      )
    ) {
      authors = candidate.replace(/[0-9†‡§]+/g, '').replace(/\s+,/g, ',').trim()
      break
    }
  }

  // 4. 초록(Abstract) 추출
  let abstract = ''
  const abstractRegex =
    /(?:^|\n)\s*(?:abstract|a\s*b\s*s\s*t\s*r\s*a\s*c\s*t|초\s*록|요\s*약|국문초록)\s*[:：\-—.]?\s*\n?([\s\S]{40,1800}?)(?=\n\s*(?:key\s*words?|주제어|키워드|핵심어|1\.\s*introduction|i\.\s*introduction|1\.\s*서론|서\s*론)\b|$)/i
  const absMatch = cleanText.match(abstractRegex)
  if (absMatch && absMatch[1]) {
    abstract = absMatch[1].replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim()
  } else {
    // Fallback: 본문 앞부분에서 가장 문단다운 텍스트 선택
    const paragraphCandidates = lines
      .slice(titleIndex + 1, titleIndex + 25)
      .filter((l) => l.length > 35)
    abstract = paragraphCandidates.slice(0, 4).join(' ').slice(0, 650)
  }

  // 5. 명시적 키워드 추출
  let keywords = []
  const kwRegex =
    /(?:key\s*words?|주제어|키워드|핵심어)\s*[:：\-—.]?\s*([^\n]+(?:\n[^\n]{1,80})?)/i
  const kwMatch = cleanText.match(kwRegex)
  if (kwMatch && kwMatch[1]) {
    const kwLine = kwMatch[1]
      .split(/\n\s*(?:1\.|i\.|introduction|서론|©)/i)[0]
      .replace(/\n/g, ' ')
    keywords = kwLine
      .split(/[,;·•/|]/)
      .map((k) => k.replace(/^\d+\.\s*/, '').replace(/\.$/, '').trim())
      .filter((k) => k.length >= 2 && k.length <= 36)
      .slice(0, 7)
  }

  // 명시적 키워드가 없으면 제목 + 초록에서 빈도 기반 핵심어 도출
  if (keywords.length === 0) {
    const corpus = `${title} ${abstract}`
    const tokens = corpus.match(/[가-힣]{2,10}|[A-Za-z][A-Za-z-]{3,22}/g) || []
    const freq = new Map()
    for (const raw of tokens) {
      const lower = raw.toLowerCase()
      if (STOPWORDS.has(lower)) continue
      freq.set(raw, (freq.get(raw) || 0) + 1)
    }
    keywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word]) => word)
  }

  // 6. 학술지 추정
  const journalLine = lines.find((l) =>
    /(journal|fibers|textile|fashion|apparel|polymer|학회지|학술지|논문집)/i.test(l) &&
    l !== title &&
    l.length <= 90,
  )

  return {
    title: title.slice(0, 220),
    authors: authors || '저자 확인 필요',
    journal: journalLine || '',
    year,
    abstract: abstract || '초록 텍스트를 자동으로 찾지 못했습니다. 직접 입력하거나 Gemini AI 분석을 실행해 주세요.',
    keywords: keywords.length > 0 ? Array.from(new Set(keywords)) : ['의류학', '논문'],
  }
}
