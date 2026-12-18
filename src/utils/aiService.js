import { extractPaperMetadataLocally } from './pdfParser'

export const GEMINI_MODEL = 'gemini-3.5-flash-lite'
const GEMINI_KEY_STORAGE = 'lab_gemini_api_key'

export function getSavedGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || ''
  } catch {
    return ''
  }
}

export function saveGeminiKey(key) {
  try {
    const trimmed = (key || '').trim()
    if (trimmed) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed)
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE)
    }
  } catch {
    // ignore storage error
  }
}

export function clearGeminiKey() {
  try {
    localStorage.removeItem(GEMINI_KEY_STORAGE)
  } catch {
    // ignore storage error
  }
}

/**
 * HTTP 상태코드 및 예외를 입문자도 이해하기 쉬운 한국어 메시지로 변환합니다.
 */
export function formatGeminiErrorMessage(error) {
  if (!error) {
    return 'AI 요청 중 알 수 없는 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.'
  }

  if (error.friendlyMessage) {
    return error.friendlyMessage
  }

  const status = error.status
  if (status === 400 || status === 401 || status === 403) {
    return '입력하신 Gemini API 키가 올바르지 않거나 사용 권한이 없습니다. Google AI Studio에서 키를 다시 확인한 뒤 상단 ‘AI 설정(API 키)’에서 새로 저장해 주세요.'
  }
  if (status === 429) {
    return '무료 AI 호출 한도를 잠시 초과했습니다. 약 1분 정도 기다린 뒤 다시 시도해 주세요.'
  }
  if (status === 404) {
    return `AI 모델(${GEMINI_MODEL})을 찾지 못했습니다. API 키 설정을 확인하거나 잠시 후 다시 시도해 주세요.`
  }
  if (status >= 500) {
    return 'Google AI 서버가 일시적으로 혼잡합니다. 잠시 후 다시 시도해 주세요.'
  }

  if (
    error.name === 'TypeError' ||
    /failed to fetch|networkerror|network/i.test(error.message || '')
  ) {
    return '인터넷 연결이 불안정하거나 네트워크 통신에 실패했습니다. Wi-Fi 또는 인터넷 연결을 확인한 뒤 다시 시도해 주세요.'
  }

  return 'AI 초고 생성 중 문제가 발생했습니다. API 키와 인터넷 연결 상태를 확인한 뒤 다시 시도해 주세요.'
}

async function callGemini({ promptText, apiKey, expectJson = false }) {
  const trimmedKey = (apiKey || '').trim()
  if (!trimmedKey) {
    const err = new Error('NO_API_KEY')
    err.code = 'NO_API_KEY'
    err.friendlyMessage =
      'Gemini API 키가 아직 등록되지 않았습니다. 오른쪽 위 ‘AI 설정(API 키)’ 버튼을 눌러 본인의 API 키를 먼저 저장해 주세요.'
    throw err
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(trimmedKey)}`

  let response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.65,
          ...(expectJson ? { responseMimeType: 'application/json' } : {}),
        },
      }),
    })
  } catch (networkErr) {
    const err = new Error('NETWORK_ERROR')
    err.name = 'TypeError'
    err.friendlyMessage =
      '인터넷 연결이 불안정하거나 네트워크 요청이 차단되었습니다. 인터넷 상태를 확인한 뒤 다시 시도해 주세요.'
    throw err
  }

  if (!response.ok) {
    const err = new Error(`HTTP_${response.status}`)
    err.status = response.status
    err.friendlyMessage = formatGeminiErrorMessage(err)
    throw err
  }

  const data = await response.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text || !text.trim()) {
    const err = new Error('EMPTY_RESPONSE')
    err.friendlyMessage =
      'AI가 응답을 생성하지 못했습니다. 주제를 조금 더 구체적으로 입력한 뒤 다시 시도해 주세요.'
    throw err
  }

  if (!expectJson) {
    return text.trim()
  }

  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    const err = new Error('JSON_PARSE_ERROR')
    err.friendlyMessage =
      'AI 응답 형식을 정리하는 중 문제가 발생했습니다. 버튼을 한 번 더 눌러 다시 생성해 주세요.'
    throw err
  }
}

/**
 * [3단계 핵심 기능] '콘텐츠 아이디어 & 초고' 탭에서 Gemini 3.5 Flash Lite로
 * 연구 아이디어 / 발표 초고 / 학부생 해설 글을 생성합니다.
 */
export async function generateContentDraftWithGemini({
  topic = '',
  selectedResearch = null,
  generationType = '연구 아이디어 3가지',
  apiKey = '',
}) {
  const cleanTopic = topic.trim()
  if (!cleanTopic && !selectedResearch) {
    const err = new Error('EMPTY_INPUT')
    err.friendlyMessage =
      '연구 주제를 직접 입력하거나, 아래 목록에서 기존 연구 자료를 하나 선택해 주세요.'
    throw err
  }

  const typeInstructions = {
    '연구 아이디어 3가지':
      '의류학과 연구실(교수·대학원생·학부연구생)이 바로 착수할 수 있는 창의적이고 실현 가능한 후속 연구 아이디어 3가지를 번호를 매겨 제안해 주세요. 각 아이디어마다 [주제명 / 연구 배경 / 핵심 실험·방법 / 기대 성과]를 깔끔하게 정리해 주세요.',
    '학회/세미나 발표 초고':
      '국내외 의류학·섬유학 학술대회 또는 연구실 정기 세미나에서 발표할 수 있는 체계적인 발표 초고를 작성해 주세요. [1. 연구 배경 및 문제 제기 / 2. 핵심 연구 내용 및 방법 / 3. 주요 시사점 및 기대 효과 / 4. 예상 질의응답(Q&A) 포인트 2가지] 구조로 작성해 주세요.',
    '학부생용 쉬운 해설 글':
      '의류학과 학부생들이 전공 수업이나 학과 소식지에서 흥미롭게 읽을 수 있도록, 어려운 전문 용어를 일상 속 패션·섬유 예시로 쉽게 풀어쓴 해설 글을 작성해 주세요. [흥미로운 도입 / 핵심 원리 쉽게 이해하기 / 우리 일상과 패션 산업에서의 의미 / 생각해 볼 질문] 순서로 친근하고 명쾌하게 작성해 주세요.',
  }

  const refBlock = selectedResearch
    ? `[참고할 기존 연구 자료]
- 구분: ${selectedResearch.sourceLabel}
- 제목: ${selectedResearch.title}
- 요약: ${selectedResearch.summary || '요약 없음'}
- 키워드: ${(selectedResearch.tags || []).join(', ') || '없음'}`
    : '[참고할 기존 연구 자료]\n선택 없음 (직접 입력 주제 기반)'

  const promptText = `당신은 대학교 의류학과(패션·섬유소재) 연구실의 전문 학술 콘텐츠 작성 AI 어시스턴트입니다.

[생성 유형]
${generationType}

[직접 입력된 주제/키워드]
${cleanTopic || '선택된 기존 연구 자료를 중심으로 작성'}

${refBlock}

[작성 지침]
${typeInstructions[generationType] || typeInstructions['연구 아이디어 3가지']}
- 모든 내용은 자연스럽고 품격 있는 한국어로 작성하세요.
- 반드시 아래 JSON 형식으로만 응답하세요:
{
  "title": "생성된 콘텐츠에 어울리는 간결하고 매력적인 한국어 제목",
  "target": "추천 활용 대상 (예: 연구실 정기 세미나, 춘계 학술대회 발표, 학부 전공 수업 자료 등)",
  "content": "줄바꿈(\\n)을 활용해 읽기 좋게 정리된 본문 전체"
}`

  const parsed = await callGemini({
    promptText,
    apiKey,
    expectJson: true,
  })

  const categoryMap = {
    '연구 아이디어 3가지': '세미나 주제',
    '학회/세미나 발표 초고': '학회 발표 초고',
    '학부생용 쉬운 해설 글': '교육 콘텐츠',
  }

  return {
    title:
      parsed.title ||
      cleanTopic ||
      `${selectedResearch?.title || '의류학'} 기반 ${generationType}`,
    category: categoryMap[generationType] || '세미나 주제',
    generationType,
    target: parsed.target || '의류학과 연구실 공유용',
    content: parsed.content || '',
    sourceTitle: selectedResearch?.title || '',
    model: GEMINI_MODEL,
  }
}

/**
 * 축적된 관련연구 자료 및 랩 미팅 기록을 Gemini 3.5 Flash Lite로 분석하여 후속 연구를 도출합니다.
 */
export async function analyzeRelatedStudiesForFollowUp({
  records,
  projects = [],
  focusQuestion = '',
  apiKey = '',
}) {
  const recordSummary = records
    .slice(0, 20)
    .map(
      (r, idx) =>
        `[${idx + 1}] (${r.recordType}) ${r.title} | 날짜: ${r.date} | 태그: ${(r.tags || []).join(', ')}\n요약: ${r.summary}\n핵심발견/이슈: ${r.keyFindings || '-'}`,
    )
    .join('\n\n')

  const projectSummary = projects
    .slice(0, 6)
    .map((p) => `- ${p.title} (${p.agency || '과제'})`)
    .join('\n')

  const promptText = `당신은 의류학과(패션·섬유소재) 연구실의 수석 연구 전략 AI 어시스턴트입니다.
아래는 연구실 데이터베이스에 축적된 관련 연구 자료 및 랩 미팅 기록입니다.

[현재 수행 중인 연구과제]
${projectSummary || '없음'}

[축적된 관련 연구 및 미팅 기록]
${recordSummary}

[교수님 추가 분석 요청]
${focusQuestion || '축적된 기록의 공통 패턴과 미해결 한계를 도출하고, 실현 가능한 후속 연구 주제 3건을 제안해 주세요.'}

반드시 아래 JSON 형식으로만 한국어 응답을 작성하세요:
{
  "overview": "전체 연구·미팅 기록 종합 진단 (2~3문장)",
  "keyPatterns": ["발견된 핵심 연구 패턴 또는 미해결 공백 3~4개"],
  "proposals": [
    {
      "title": "추천 후속 연구 주제명",
      "rationale": "축적된 어떤 기록/미팅 이슈에서 도출되었는지 근거 설명",
      "methodology": "제안 실험/연구 방법론 요약",
      "expectedImpact": "기대 성과(논문, 특허, 과제 연계 등)",
      "keywords": ["키워드1", "키워드2", "키워드3"]
    }
  ]
}`

  const parsed = await callGemini({
    promptText,
    apiKey,
    expectJson: true,
  })

  return {
    mode: GEMINI_MODEL,
    generatedAt: new Date().toLocaleString('ko-KR'),
    ...parsed,
  }
}

/**
 * 업로드된 PDF에서 추출한 텍스트를 분석하여 논문 메타데이터(제목, 저자, 학술지, 연도, 초록, 키워드)를 도출합니다.
 */
export async function analyzePaperFromPdfText({
  rawText,
  fileName,
  apiKey = '',
}) {
  const trimmedKey = (apiKey || '').trim()
  const localResult = extractPaperMetadataLocally(rawText, fileName)

  if (!trimmedKey) {
    return {
      mode: 'local-parser',
      ...localResult,
    }
  }

  const snippet = (rawText || '').slice(0, 12000)
  const promptText = `다음은 학술 논문 PDF의 앞부분에서 추출한 원문 텍스트입니다.
논문의 제목, 저자, 학술지명, 발행연도, 초록(Abstract), 핵심 키워드(5~7개)를 정확히 추출해 주세요.
초록이 영문이어도 원문 의미를 충실히 유지해 정리하고, 키워드는 논문 본문/초록의 핵심 전문용어로 추출하세요.

[파일명]
${fileName}

[PDF 추출 텍스트]
${snippet}

반드시 아래 JSON 형식으로만 응답하세요:
{
  "title": "논문 전체 제목",
  "authors": "저자 목록 (쉼표 구분)",
  "journal": "학술지 또는 학회명 (알 수 없으면 빈 문자열)",
  "year": "발행연도 4자리",
  "abstract": "논문 초록 전문 또는 핵심 요약",
  "keywords": ["키워드1", "키워드2", "키워드3", "키워드4", "키워드5"]
}`

  const parsed = await callGemini({
    promptText,
    apiKey: trimmedKey,
    expectJson: true,
  })

  return {
    mode: GEMINI_MODEL,
    title: parsed.title || localResult.title,
    authors: parsed.authors || localResult.authors,
    journal: parsed.journal || localResult.journal,
    year: String(parsed.year || localResult.year),
    abstract: parsed.abstract || localResult.abstract,
    keywords:
      Array.isArray(parsed.keywords) && parsed.keywords.length > 0
        ? parsed.keywords.map((k) => String(k).trim()).filter(Boolean)
        : localResult.keywords,
  }
}
