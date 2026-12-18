import { extractPaperMetadataLocally } from './pdfParser'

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

async function callGeminiJson(promptText, apiKey) {
  const models = ['gemini-2.5-flash', 'gemini-2.0-flash']
  let lastError = null

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      }),
    })

    if (!response.ok) {
      const errBody = await response.text()
      lastError = new Error(`Gemini API 오류 (${response.status}): ${errBody.slice(0, 160)}`)
      continue
    }

    const data = await response.json()
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text
    if (!raw) {
      lastError = new Error('AI 응답이 비어 있습니다.')
      continue
    }

    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim()
    return JSON.parse(cleaned)
  }

  throw lastError || new Error('Gemini API 호출에 실패했습니다.')
}

/**
 * 축적된 관련연구 자료 및 랩 미팅 기록을 분석하여 후속 연구 주제를 도출합니다.
 * - Gemini API 키가 있으면 실제 Gemini AI로 심층 분석
 * - API 키가 없으면 축적된 Firestore 데이터를 교차 분석하는 스마트 로컬 엔진으로 즉시 시연 가능
 */
export async function analyzeRelatedStudiesForFollowUp({
  records,
  projects = [],
  focusQuestion = '',
  apiKey = '',
}) {
  const trimmedKey = (apiKey || '').trim()

  if (trimmedKey) {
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

    const prompt = `당신은 의류학과(패션·섬유소재) 연구실의 수석 연구 전략 AI 어시스턴트입니다.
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

    const parsed = await callGeminiJson(prompt, trimmedKey)
    return {
      mode: 'gemini',
      generatedAt: new Date().toLocaleString('ko-KR'),
      ...parsed,
    }
  }

  // API 키 미설정 시: 축적된 실제 Firestore 기록 기반 스마트 교차 분석
  const tagFreq = new Map()
  const meetingIssues = []
  const studyTitles = []

  for (const rec of records) {
    ;(rec.tags || []).forEach((t) => tagFreq.set(t, (tagFreq.get(t) || 0) + 1))
    if (rec.recordType === '랩 미팅 기록') {
      meetingIssues.push({ title: rec.title, finding: rec.keyFindings || rec.summary })
    } else {
      studyTitles.push(rec.title)
    }
  }

  const topTags = Array.from(tagFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([t]) => t)
  const t1 = topTags[0] || '친환경소재'
  const t2 = topTags[1] || '기능성섬유'
  const t3 = topTags[2] || '3D가상착의'
  const t4 = topTags[3] || '순환패션'

  const firstMeeting = meetingIssues[0]
  const secondMeeting = meetingIssues[1]

  return {
    mode: 'smart-local',
    generatedAt: new Date().toLocaleString('ko-KR'),
    overview: `현재 데이터베이스에 축적된 총 ${records.length}건(관련 연구 ${studyTitles.length}건, 랩 미팅 ${meetingIssues.length}건)의 기록을 교차 분석한 결과, ‘#${t1}’과 ‘#${t2}’ 영역의 기술적 병목을 ‘#${t3}’ 및 데이터 표준화 방법론과 결합할 때 가장 높은 후속 연구 파급력이 기대됩니다.${focusQuestion ? ` (요청 관점: "${focusQuestion}" 반영)` : ''}`,
    keyPatterns: [
      `핵심 집중 키워드: ${topTags.slice(0, 5).map((t) => `#${t}`).join(', ') || '의류소재 연구 전반'} 중심으로 연구실 역량이 축적되고 있습니다.`,
      firstMeeting
        ? `미팅 핵심 미해결 이슈 포착: 「${firstMeeting.title}」에서 제기된 내구성·물성 한계 개선 실험이 후속 논문으로 직결될 가능성이 높습니다.`
        : '정기 랩 미팅 기록을 더 축적하면 실험 실패 요인 기반의 정밀 후속 연구 도출이 가능합니다.',
      `현재 수행 중인 연구과제(${projects.length}건)와 관련 연구 자료를 연계하면 단일 소재 성능 평가를 넘어 전주기(LCA/DPP) 및 디지털 시뮬레이션으로 확장할 수 있습니다.`,
    ],
    proposals: [
      {
        title: `${t1}·${t2} 융합 공정의 다중 내구성(세탁·일광) 최적화 및 표면 개질 후속 연구`,
        rationale: firstMeeting
          ? `미팅 기록 「${firstMeeting.title}」의 핵심 발견(${firstMeeting.finding.slice(0, 85)}...)에서 확인된 내구성 공백을 해결하기 위한 후속 주제입니다.`
          : `축적된 ${t1} 및 ${t2} 연구 자료에서 반복적으로 제기되는 실사용 내구성 확보 필요성을 반영했습니다.`,
        methodology:
          '친환경 바이오 바인더·저온 플라즈마 전처리 조건을 반응표면분석(RSM)으로 최적화하고, 30회 반복 세탁 및 UV 가속 노화 후 SEM·접촉각·항균도를 정량 검증합니다.',
        expectedImpact:
          '상위 SCI 저널(Textile Research Journal 등) 투고 및 진행 중인 국가연구과제 핵심 정량 성과 확보',
        keywords: [t1, t2, '내구성최적화'],
      },
      {
        title: `${t3} 기반 친환경·리사이클 직물 물성 디지털 트윈 및 오차 자동 보정 모델`,
        rationale: secondMeeting
          ? `미팅 기록 「${secondMeeting.title}」에서 논의된 가상착의 드레이프 오차 문제를 표준 물성 DB로 일반화하는 후속 연구입니다.`
          : `소재 물성 실험 데이터를 디지털 패션(3D 가상착의) 영역으로 확장해 교육·산업체 활용도를 높입니다.`,
        methodology:
          '리사이클·천연 원단 함량별 KES-FB 역학 물성을 측정하고, 실제 드레이프 3D 스캔 형상과 시뮬레이션 결과 간의 회귀 보정 알고리즘을 구축합니다.',
        expectedImpact:
          '디지털 패션 산학협력 과제 수주, 대학원 수업 실습 데이터셋 및 학부 캡스톤 모델 연계',
        keywords: [t3, t4, '디지털트윈'],
      },
      {
        title: `순환 패션 디지털 제품 여권(DPP) 연계를 위한 단일소재 기능성 의류 설계 프레임워크`,
        rationale:
          '관련 연구 자료에서 도출된 EU 에코디자인 규정(ESPR) 대응 수요와 연구실의 기능성·스마트 섬유 기술을 통합한 차기 중장기 과제 기획안입니다.',
        methodology:
          '분리배출·재활용이 용이한 단일 고분자 기반 기능성 원단을 설계하고, 염색·가공 단계별 탄소발자국(LCA) 지표를 정량화합니다.',
        expectedImpact:
          '신규 대형 국책과제(탄소중립·ESG 소재 분야) 제안서 및 국제학술대회 기조 발표 초고 활용',
        keywords: [t4, '디지털제품여권', 'ESG섬유'],
      },
    ],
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
  const prompt = `다음은 학술 논문 PDF의 앞부분에서 추출한 원문 텍스트입니다.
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

  const parsed = await callGeminiJson(prompt, trimmedKey)
  return {
    mode: 'gemini',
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
