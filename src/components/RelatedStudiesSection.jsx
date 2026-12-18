import { useMemo, useState, useEffect } from 'react'
import {
  FlaskConical,
  Sparkles,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Calendar,
  User,
  MessageSquareText,
  BookOpen,
  Lightbulb,
  Database,
  Loader2,
  Save,
  X,
  KeyRound,
  History,
  Globe,
  Lock,
  ArrowDownUp,
} from 'lucide-react'
import { RELATED_RECORD_TYPES } from '../data/sampleData'
import { sortItemsByDate } from '../utils/sortByDate'
import {
  analyzeRelatedStudiesForFollowUp,
  formatGeminiErrorMessage,
  GEMINI_MODEL,
} from '../utils/aiService'

const EMPTY_FORM = {
  recordType: '관련 연구 자료',
  isPublic: true,
  title: '',
  date: new Date().toISOString().slice(0, 10),
  author: '',
  summary: '',
  keyFindings: '',
  tagsInput: '',
  linkUrl: '',
}

export default function RelatedStudiesSection({
  records,
  projects,
  savedInsights,
  loading,
  isAdmin,
  isSaving,
  isSeeding,
  geminiApiKey,
  onOpenAiSettings,
  onSaveRecord,
  onToggleRecordVisibility,
  onDeleteRecordRequest,
  onSaveAiInsight,
  onDeleteInsightRequest,
  onSeedRecords,
  onNotify,
}) {
  const [selectedType, setSelectedType] = useState('전체')
  const [visibilityFilter, setVisibilityFilter] = useState('전체')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('전체')
  const [sortOrder, setSortOrder] = useState('desc')

  // AI Follow-up analysis state
  const [focusQuestion, setFocusQuestion] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [isSavingInsight, setIsSavingInsight] = useState(false)

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isModalOpen) {
      if (editingItem) {
        setForm({
          recordType: editingItem.recordType || '관련 연구 자료',
          isPublic: editingItem.isPublic !== false,
          title: editingItem.title || '',
          date: editingItem.date || new Date().toISOString().slice(0, 10),
          author: editingItem.author || '',
          summary: editingItem.summary || '',
          keyFindings: editingItem.keyFindings || '',
          tagsInput: (editingItem.tags || []).join(', '),
          linkUrl: editingItem.linkUrl || '',
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setError('')
    }
  }, [isModalOpen, editingItem])

  // 비로그인/일반 방문자는 공개(isPublic !== false) 자료만 표시
  const visibleRecords = useMemo(() => {
    if (isAdmin) return records
    return records.filter((r) => r.isPublic !== false)
  }, [records, isAdmin])

  const allTags = useMemo(() => {
    const set = new Set()
    visibleRecords.forEach((r) => (r.tags || []).forEach((t) => set.add(t)))
    return ['전체', ...Array.from(set)]
  }, [visibleRecords])

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = visibleRecords.filter((rec) => {
      const recIsPublic = rec.isPublic !== false
      const matchesVisibility =
        !isAdmin ||
        visibilityFilter === '전체' ||
        (visibilityFilter === '공개' && recIsPublic) ||
        (visibilityFilter === '비공개' && !recIsPublic)
      const matchesType =
        selectedType === '전체' || rec.recordType === selectedType
      const matchesTag =
        selectedTag === '전체' || (rec.tags || []).includes(selectedTag)
      const matchesQuery =
        !q ||
        (rec.title || '').toLowerCase().includes(q) ||
        (rec.summary || '').toLowerCase().includes(q) ||
        (rec.keyFindings || '').toLowerCase().includes(q) ||
        (rec.author || '').toLowerCase().includes(q) ||
        (rec.tags || []).some((t) => t.toLowerCase().includes(q))
      return matchesVisibility && matchesType && matchesTag && matchesQuery
    })
    return sortItemsByDate(filtered, (r) => r.date, sortOrder)
  }, [visibleRecords, isAdmin, visibilityFilter, selectedType, selectedTag, searchQuery, sortOrder])

  const studyCount = records.filter((r) => r.recordType === '관련 연구 자료').length
  const meetingCount = records.filter((r) => r.recordType === '랩 미팅 기록').length

  const handleRunAnalysis = async () => {
    if (records.length === 0) {
      onNotify(
        '분석할 관련 연구 자료나 미팅 기록이 없습니다. 먼저 기록을 등록하거나 샘플을 채워 주세요.',
        'info',
      )
      return
    }
    setIsAnalyzing(true)
    try {
      const result = await analyzeRelatedStudiesForFollowUp({
        records,
        projects,
        focusQuestion: focusQuestion.trim(),
        apiKey: geminiApiKey,
      })
      setAnalysisResult(result)
      onNotify(
        `${GEMINI_MODEL} AI가 축적된 연구·미팅 기록을 분석해 후속 연구를 도출했습니다!`,
      )
    } catch (err) {
      console.error('AI analysis error:', err)
      onNotify(formatGeminiErrorMessage(err), 'error')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleSaveCurrentInsight = async () => {
    if (!analysisResult || !isAdmin) return
    setIsSavingInsight(true)
    try {
      await onSaveAiInsight({
        focusQuestion: focusQuestion.trim() || '전체 축적 기록 기반 후속 연구 도출',
        mode: analysisResult.mode,
        recordCount: records.length,
        overview: analysisResult.overview,
        keyPatterns: analysisResult.keyPatterns || [],
        proposals: analysisResult.proposals || [],
        generatedAt: analysisResult.generatedAt,
      })
    } finally {
      setIsSavingInsight(false)
    }
  }

  const handleSubmitRecord = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('제목을 입력해 주세요.')
      return
    }
    if (!form.summary.trim()) {
      setError('내용 요약을 입력해 주세요.')
      return
    }

    let safeUrl = form.linkUrl.trim()
    if (safeUrl && !/^https?:\/\//i.test(safeUrl)) {
      safeUrl = `https://${safeUrl}`
    }

    const tags = form.tagsInput
      .split(',')
      .map((t) => t.replace(/^#/, '').trim())
      .filter(Boolean)

    const ok = await onSaveRecord(
      {
        recordType: form.recordType,
        isPublic: Boolean(form.isPublic),
        title: form.title.trim(),
        date: form.date || new Date().toISOString().slice(0, 10),
        author: form.author.trim() || '연구실 구성원',
        summary: form.summary.trim(),
        keyFindings: form.keyFindings.trim(),
        tags: tags.length > 0 ? Array.from(new Set(tags)) : ['관련연구'],
        linkUrl: safeUrl,
      },
      editingItem?.id || null,
    )

    if (ok) {
      setIsModalOpen(false)
      setEditingItem(null)
    }
  }

  return (
    <section className="space-y-6">
      {/* Intro Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.04)] sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3 py-1 text-xs font-semibold text-[#8B1E2D]">
            <FlaskConical className="h-3.5 w-3.5" />
            Related Research DB &amp; AI Follow-up Lab
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            관련연구 자료 · 미팅 기록 &amp; AI 후속 연구 도출
          </h2>
          <p className="mt-1 text-sm text-[#5F5558]">
            데이터베이스에 축적된 관련 연구 자료와 랩 미팅 기록을 AI로 분석하여 새로운 후속 연구 주제를 도출합니다.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setEditingItem(null)
              setIsModalOpen(true)
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#8B1E2D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>연구·미팅 기록 추가</span>
          </button>
        )}
      </div>

      {/* Admin-Only AI Follow-up Research Studio Panel */}
      {isAdmin && (
      <div className="rounded-2xl border border-[#E7C6CC] bg-gradient-to-br from-[#FFF9FA] via-white to-[#FDF3F5] p-6 shadow-[0_4px_18px_rgba(139,30,45,0.06)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B1E2D] px-3 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                AI 후속 연구 도출 엔진 ({GEMINI_MODEL})
              </span>
              <span className="rounded-full border border-[#EBCBD1] bg-white px-2.5 py-0.5 text-xs font-medium text-[#7A303B]">
                분석 대상 DB: 관련 연구 {studyCount}건 · 랩 미팅 {meetingCount}건
              </span>
            </div>
            <h3 className="mt-2.5 text-lg font-bold text-[#2A181C]">
              축적된 연구 자료 및 미팅 기록을 AI로 종합 분석하기
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#69565A]">
              {geminiApiKey
                ? `현재 ${GEMINI_MODEL} 모델이 연결되어 있습니다. 아래 버튼을 누르면 DB 전체 기록을 심층 분석해 후속 연구를 제안합니다.`
                : '오른쪽 위 ‘AI 설정(API 키)’에서 본인의 Gemini API 키를 저장하시면 축적된 DB 기록을 분석해 후속 연구를 도출합니다.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAiSettings}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2C2C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#8B1E2D] transition hover:bg-[#FDF2F4] cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{geminiApiKey ? 'AI 설정(API 키)' : 'API 키 등록하기'}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={focusQuestion}
            onChange={(e) => setFocusQuestion(e.target.value)}
            placeholder="선택 입력: 특별히 집중하고 싶은 관점 (예: 천연염색과 3D 가상착의를 융합한 후속 과제 제안)"
            className="flex-1 rounded-xl border border-[#E3C8CD] bg-white px-4 py-2.5 text-sm text-[#1F242D] placeholder:text-[#9C868A] outline-none focus:border-[#8B1E2D] focus:ring-2 focus:ring-[#8B1E2D]/10"
          />
          <button
            type="button"
            disabled={isAnalyzing || records.length === 0}
            onClick={handleRunAnalysis}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#8B1E2D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] disabled:opacity-50 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>AI 분석 중...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>후속 연구 도출 실행</span>
              </>
            )}
          </button>
        </div>

        {/* Live AI Result */}
        {analysisResult && (
          <div className="mt-5 space-y-4 rounded-2xl border border-[#EBCBD1] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4E8EA] pb-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[#8B1E2D]" />
                <span className="text-sm font-bold text-[#8B1E2D]">
                  AI 분석 및 후속 연구 제안 리포트
                </span>
                <span className="rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B1E2D]">
                  {analysisResult.mode === 'gemini'
                    ? 'Gemini AI 실시간 분석'
                    : '스마트 DB 교차 분석'}
                </span>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  disabled={isSavingInsight}
                  onClick={handleSaveCurrentInsight}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#4A1822] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#361119] disabled:opacity-60 cursor-pointer"
                >
                  {isSavingInsight ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>분석 결과 DB에 저장</span>
                </button>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#3A3033]">
              {analysisResult.overview}
            </p>

            {/* Key Patterns */}
            {analysisResult.keyPatterns?.length > 0 && (
              <div className="rounded-xl bg-[#FCF8F8] p-4">
                <p className="text-xs font-bold text-[#8B1E2D]">
                  핵심 패턴 및 미해결 연구 공백
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#4C4043]">
                  {analysisResult.keyPatterns.map((pattern, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B1E2D]" />
                      <span>{pattern}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Follow-up Proposals */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {(analysisResult.proposals || []).map((prop, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-xl border border-[#EFE2E4] bg-[#FFFCFC] p-4"
                >
                  <div>
                    <span className="inline-block rounded bg-[#8B1E2D]/10 px-2 py-0.5 text-[11px] font-bold text-[#8B1E2D]">
                      후속 연구 제안 {idx + 1}
                    </span>
                    <h4 className="mt-2 text-sm font-bold leading-snug text-[#1F242D]">
                      {prop.title}
                    </h4>
                    <div className="mt-3 space-y-2 text-xs leading-relaxed text-[#524649]">
                      <p>
                        <strong className="text-[#8B1E2D]">도출 근거:</strong>{' '}
                        {prop.rationale}
                      </p>
                      <p>
                        <strong className="text-[#4A1822]">제안 방법:</strong>{' '}
                        {prop.methodology}
                      </p>
                      <p>
                        <strong className="text-[#4A1822]">기대 성과:</strong>{' '}
                        {prop.expectedImpact}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1 pt-2 border-t border-[#F4EAEB]">
                    {(prop.keywords || []).map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full bg-[#FDF2F4] px-2 py-0.5 text-[11px] font-medium text-[#8B1E2D]"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Previously Saved AI Insights from Firestore */}
        {savedInsights.length > 0 && (
          <div className="mt-4 border-t border-[#F0DCE0] pt-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#6E343E]">
              <History className="h-3.5 w-3.5" />
              <span>저장된 AI 후속 연구 분석 이력 ({savedInsights.length}건)</span>
            </div>
            <div className="space-y-2">
              {savedInsights.map((ins) => (
                <div
                  key={ins.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE2E4] bg-white px-4 py-2.5 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => setAnalysisResult(ins)}
                    className="text-left font-medium text-[#3B2E31] hover:text-[#8B1E2D] cursor-pointer"
                  >
                    <span className="font-bold text-[#8B1E2D]">
                      [{ins.generatedAt || '저장됨'}]
                    </span>{' '}
                    {ins.focusQuestion} ({ins.proposals?.length || 0}건 제안 보기)
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteInsightRequest(ins)}
                      className="text-[#8C7B7E] hover:text-rose-600 cursor-pointer"
                      aria-label="분석 이력 삭제"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Filter & Search Bar for Records */}
      <div className="space-y-4 rounded-2xl border border-[#EAE1DF] bg-white p-5 shadow-[0_1px_3px_rgba(139,30,45,0.03)]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {['전체', ...RELATED_RECORD_TYPES].map((type) => {
              const isActive = selectedType === type
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#8B1E2D] text-white'
                      : 'border border-[#EAE0E1] bg-[#FCF9F9] text-[#4E4245] hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
                  }`}
                >
                  {type}
                </button>
              )
            })}

            {isAdmin && (
              <div className="ml-1 flex items-center gap-1 rounded-full border border-[#EAE0E1] bg-[#FCF9F9] p-0.5">
                {['전체', '공개', '비공개'].map((vis) => {
                  const active = visibilityFilter === vis
                  return (
                    <button
                      key={vis}
                      type="button"
                      onClick={() => setVisibilityFilter(vis)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-[#4A1822] text-white'
                          : 'text-[#6C5E61] hover:text-[#8B1E2D]'
                      }`}
                    >
                      {vis === '공개' && <Globe className="h-3 w-3" />}
                      {vis === '비공개' && <Lock className="h-3 w-3" />}
                      <span>{vis === '전체' ? '공개여부 전체' : vis}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2 text-xs font-semibold text-[#5A4348] transition hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D] cursor-pointer"
              title="실제 기록·미팅 날짜 기준 정렬 전환"
            >
              <ArrowDownUp className="h-3.5 w-3.5 text-[#8B1E2D]" />
              <span>
                {sortOrder === 'desc' ? '날짜 최신순' : '날짜 오래된순'}
              </span>
            </button>

            <div className="relative w-full md:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7B7E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="자료·미팅 내용, 키워드 검색..."
                className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] py-2 pl-9 pr-9 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8C7B7E] hover:bg-[#F3E8EA] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {allTags.map((tag) => {
            const isActive = selectedTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  setSelectedTag((prev) =>
                    prev === tag && tag !== '전체' ? '전체' : tag,
                  )
                }
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-[#4A1822] text-white'
                    : 'bg-[#F7F1F2] text-[#4E4245] hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
                }`}
              >
                {tag === '전체' ? '전체 태그' : `#${tag}`}
              </button>
            )
          })}
        </div>
      </div>

      {/* Records List */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-[#EAE1DF] bg-white p-6"
            >
              <div className="h-5 w-28 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-6 w-3/4 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-16 rounded bg-[#FAF3F4]" />
            </div>
          ))}
        </div>
      ) : visibleRecords.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/90 px-6 py-16 text-center">
          <FlaskConical className="mx-auto h-9 w-9 text-[#A38A8F]" />
          <p className="mt-3 text-base font-semibold text-[#2C2426]">
            축적된 관련 연구 자료 및 미팅 기록이 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B5F62]">
            {isAdmin
              ? '연구 자료와 랩 미팅 기록을 등록하면 위 AI 패널에서 후속 연구 주제를 자동 도출할 수 있습니다.'
              : '관리자가 관련 연구 및 미팅 기록을 등록하면 이곳에 공개됩니다.'}
          </p>
          {isAdmin && (
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null)
                  setIsModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B1E2D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6E1622] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>첫 기록 등록</span>
              </button>
              <button
                type="button"
                disabled={isSeeding}
                onClick={onSeedRecords}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F9E4E7] disabled:opacity-60 cursor-pointer"
              >
                {isSeeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                <span>관련연구·미팅 샘플 4건 채우기</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredRecords.map((rec) => {
            const isMeeting = rec.recordType === '랩 미팅 기록'
            const recIsPublic = rec.isPublic !== false
            return (
              <article
                key={rec.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 shadow-[0_1px_3px_rgba(139,30,45,0.03)] transition hover:border-[#D7B9BE] hover:shadow-[0_10px_22px_rgba(139,30,45,0.07)] ${
                  !recIsPublic
                    ? 'border-dashed border-[#D8B9BF] bg-[#FFFDFD]'
                    : 'border-[#EAE1DF] bg-white'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                          isMeeting
                            ? 'bg-[#4A1822] text-white'
                            : 'bg-[#FDF2F4] text-[#8B1E2D]'
                        }`}
                      >
                        {isMeeting ? (
                          <MessageSquareText className="h-3.5 w-3.5" />
                        ) : (
                          <BookOpen className="h-3.5 w-3.5" />
                        )}
                        {rec.recordType}
                      </span>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            onToggleRecordVisibility(rec, !recIsPublic)
                          }
                          title="클릭하여 공개/비공개 전환"
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                            recIsPublic
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'border-[#DFC2C7] bg-[#F7ECEE] text-[#7A2735] hover:bg-[#EFE0E3]'
                          }`}
                        >
                          {recIsPublic ? (
                            <>
                              <Globe className="h-3 w-3" />
                              <span>공개</span>
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3" />
                              <span>비공개</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#6B7280]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {rec.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {rec.author}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 text-base font-bold leading-snug text-[#1F242D]">
                    {rec.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4E5664]">
                    {rec.summary}
                  </p>

                  {rec.keyFindings && (
                    <div className="mt-3 rounded-xl border border-[#F2E3E6] bg-[#FCF7F8] p-3.5 text-xs leading-relaxed text-[#4B3A3E]">
                      <span className="font-bold text-[#8B1E2D]">
                        핵심 발견 / 후속 이슈:{' '}
                      </span>
                      {rec.keyFindings}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(rec.tags || []).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(tag)}
                        className="rounded-full bg-[#F7F1F2] px-2.5 py-1 text-xs font-medium text-[#5A4348] hover:bg-[#8B1E2D]/12 hover:text-[#8B1E2D] cursor-pointer"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4ECEB] pt-3.5">
                  {rec.linkUrl ? (
                    <a
                      href={rec.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D] hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>관련 문서·회의록 열기</span>
                    </a>
                  ) : (
                    <span className="text-xs text-[#9AA0AC]">외부 링크 없음</span>
                  )}

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(rec)
                          setIsModalOpen(true)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#5A4E51] hover:bg-[#FDF5F6] hover:text-[#8B1E2D] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>수정</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRecordRequest(rec)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#6B7280] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>삭제</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Record Add/Edit Modal */}
      {isAdmin && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1217]/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE1DF] bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#F2E9E8] bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-[#8B1E2D]">
                {editingItem ? '관련연구·미팅 기록 수정' : '새 연구 자료 / 랩 미팅 기록 추가'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-[#7A818E] hover:bg-[#F5EEEF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRecord} className="space-y-4 px-6 py-5">
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    기록 유형
                  </label>
                  <select
                    value={form.recordType}
                    onChange={(e) =>
                      setForm({ ...form, recordType: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  >
                    {RELATED_RECORD_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    날짜
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    작성자 / 참석자
                  </label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    placeholder="이소희 교수 · 김민지"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>

              {/* Public / Private Visibility Selector */}
              <div className="rounded-xl border border-[#F0DFE2] bg-[#FCF7F8] p-3.5">
                <label className="mb-2 block text-xs font-semibold text-[#374151]">
                  공개 범위 설정
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, isPublic: true })}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                      form.isPublic
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : 'border-[#E2D4D6] bg-white text-[#5A4E51] hover:bg-[#FAF7F6]'
                    }`}
                  >
                    <Globe className="h-4 w-4 shrink-0" />
                    <div>
                      <p>공개 (전체 열람)</p>
                      <p className="text-[11px] font-normal opacity-80">
                        사이트 방문자 누구나 열람 가능
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setForm({ ...form, isPublic: false })}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                      !form.isPublic
                        ? 'border-[#8B1E2D] bg-[#FDF2F4] text-[#8B1E2D]'
                        : 'border-[#E2D4D6] bg-white text-[#5A4E51] hover:bg-[#FAF7F6]'
                    }`}
                  >
                    <Lock className="h-4 w-4 shrink-0" />
                    <div>
                      <p>비공개 (관리자 전용)</p>
                      <p className="text-[11px] font-normal opacity-80">
                        관리자 로그인 시에만 표시됨
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  제목 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 12월 3주차 랩 미팅 - 천연염색 일광견뢰도 개선 방안"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  내용 요약 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="연구 동향 요약 또는 미팅에서 논의된 주요 내용을 기록하세요."
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  핵심 발견 / 미해결 이슈 (AI 후속 연구 도출에 활용됨)
                </label>
                <textarea
                  rows={2}
                  value={form.keyFindings}
                  onChange={(e) =>
                    setForm({ ...form, keyFindings: e.target.value })
                  }
                  placeholder="예: 세탁견뢰도는 우수하나 자외선 황변 현상 관찰 → UV 차단 천연 추출물 실험 필요"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    태그 (쉼표 구분)
                  </label>
                  <input
                    type="text"
                    value={form.tagsInput}
                    onChange={(e) =>
                      setForm({ ...form, tagsInput: e.target.value })
                    }
                    placeholder="천연염색, 견뢰도, 표면개질"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    외부 링크 (Google Drive 등)
                  </label>
                  <input
                    type="url"
                    value={form.linkUrl}
                    onChange={(e) =>
                      setForm({ ...form, linkUrl: e.target.value })
                    }
                    placeholder="https://drive.google.com/..."
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-[#F2E9E8] pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-[#DFD2D4] bg-white px-4 py-2.5 text-sm font-medium text-[#463B3E] hover:bg-[#FAF7F6] cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-[#8B1E2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E1622] disabled:opacity-60 cursor-pointer"
                >
                  {isSaving ? '저장 중...' : editingItem ? '수정 저장' : '기록 저장'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
