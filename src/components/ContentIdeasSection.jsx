import { useMemo, useState, useEffect } from 'react'
import {
  Lightbulb,
  Sparkles,
  Plus,
  Search,
  Pencil,
  Trash2,
  User,
  Target,
  Clock,
  Save,
  Loader2,
  AlertCircle,
  KeyRound,
  BookOpen,
  Database,
  X,
  CheckCircle2,
  ArrowDownUp,
} from 'lucide-react'
import { IDEA_CATEGORIES, IDEA_STATUSES } from '../data/sampleData'
import { sortItemsByDate } from '../utils/sortByDate'
import {
  GEMINI_MODEL,
  generateContentDraftWithGemini,
  formatGeminiErrorMessage,
} from '../utils/aiService'

const GENERATION_TYPES = [
  {
    id: '연구 아이디어 3가지',
    desc: '후속 연구 주제·실험 방법·기대 성과 3건 제안',
  },
  {
    id: '학회/세미나 발표 초고',
    desc: '배경·방법·시사점·Q&A 구조의 발표 초고',
  },
  {
    id: '학부생용 쉬운 해설 글',
    desc: '전공 수업·소식지용 친근한 해설 콘텐츠',
  },
]

const STATUS_STYLES = {
  아이디어: 'bg-[#FBF5EC] text-[#7A542E] border-[#ECDAC2]',
  '초고 작성 중': 'bg-[#FDF2F4] text-[#8B1E2D] border-[#F0CCD2]',
  '검토 완료': 'bg-[#ECF5F0] text-[#1F5E43] border-[#CBE5D7]',
}

const EMPTY_FORM = {
  title: '',
  category: IDEA_CATEGORIES[0],
  status: IDEA_STATUSES[0],
  author: '',
  target: '',
  content: '',
}

export default function ContentIdeasSection({
  ideas,
  existingResearchOptions,
  loading,
  isAdmin,
  isSaving,
  isSeeding,
  geminiApiKey,
  adminEmail,
  onOpenAiSettings,
  onSaveIdea,
  onDeleteRequest,
  onSeedIdeas,
  onNotify,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('desc')

  // Admin AI Generator State
  const [topicInput, setTopicInput] = useState('')
  const [selectedRefKey, setSelectedRefKey] = useState('')
  const [generationType, setGenerationType] = useState('연구 아이디어 3가지')
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiErrorNeedsKey, setAiErrorNeedsKey] = useState(false)
  const [generatedPreview, setGeneratedPreview] = useState(null)
  const [isSavingDraft, setIsSavingDraft] = useState(false)

  // Manual Create / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (isModalOpen) {
      if (editingItem) {
        setForm({
          title: editingItem.title || '',
          category: editingItem.category || IDEA_CATEGORIES[0],
          status: editingItem.status || IDEA_STATUSES[0],
          author: editingItem.author || '',
          target: editingItem.target || '',
          content: editingItem.content || '',
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setFormError('')
    }
  }, [isModalOpen, editingItem])

  const selectedRefItem = useMemo(
    () =>
      existingResearchOptions.find((opt) => opt.refKey === selectedRefKey) ||
      null,
    [existingResearchOptions, selectedRefKey],
  )

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = ideas.filter((idea) => {
      const matchesCat =
        selectedCategory === '전체' || idea.category === selectedCategory
      const matchesQuery =
        !q ||
        (idea.title || '').toLowerCase().includes(q) ||
        (idea.content || '').toLowerCase().includes(q) ||
        (idea.author || '').toLowerCase().includes(q) ||
        (idea.target || '').toLowerCase().includes(q)
      return matchesCat && matchesQuery
    })
    return sortItemsByDate(
      filtered,
      (i) => i.updatedDate || (typeof i.updatedAt === 'string' ? i.updatedAt : ''),
      sortOrder,
    )
  }, [ideas, selectedCategory, searchQuery, sortOrder])

  const handleGenerate = async () => {
    setAiError('')
    setAiErrorNeedsKey(false)

    if (!geminiApiKey?.trim()) {
      setAiError(
        'Gemini API 키가 아직 등록되지 않았습니다. 오른쪽 위 ‘AI 설정(API 키)’ 버튼을 눌러 무료 API 키를 먼저 저장해 주세요.',
      )
      setAiErrorNeedsKey(true)
      return
    }

    if (!topicInput.trim() && !selectedRefItem) {
      setAiError(
        '연구 주제나 키워드를 직접 입력하시거나, 아래 목록에서 기존 연구 자료를 하나 선택해 주세요.',
      )
      return
    }

    setIsGenerating(true)
    try {
      const draft = await generateContentDraftWithGemini({
        topic: topicInput,
        selectedResearch: selectedRefItem,
        generationType,
        apiKey: geminiApiKey,
      })
      setGeneratedPreview(draft)
      onNotify(`${GEMINI_MODEL} 모델로 초고를 성공적으로 생성했습니다!`)
    } catch (err) {
      const friendly = formatGeminiErrorMessage(err)
      setAiError(friendly)
      if (err.code === 'NO_API_KEY' || err.status === 400 || err.status === 401 || err.status === 403) {
        setAiErrorNeedsKey(true)
      }
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSaveGeneratedToFirestore = async () => {
    if (!generatedPreview || !isAdmin) return
    setIsSavingDraft(true)
    try {
      const today = new Date().toISOString().slice(0, 10)
      const ok = await onSaveIdea(
        {
          title: generatedPreview.title.trim(),
          category: generatedPreview.category || '세미나 주제',
          status: '초고 작성 중',
          author: `관리자 (${adminEmail || 'AI 초고'})`,
          target: generatedPreview.target || generatedPreview.generationType,
          updatedDate: today,
          content: generatedPreview.content.trim(),
          aiGenerated: true,
          aiModel: generatedPreview.model || GEMINI_MODEL,
          aiType: generatedPreview.generationType,
        },
        null,
      )
      if (ok) {
        setGeneratedPreview(null)
        setTopicInput('')
      }
    } finally {
      setIsSavingDraft(false)
    }
  }

  const handleSubmitManual = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setFormError('제목을 입력해 주세요.')
      return
    }
    if (!form.content.trim()) {
      setFormError('내용을 입력해 주세요.')
      return
    }

    const today = new Date().toISOString().slice(0, 10)
    const ok = await onSaveIdea(
      {
        title: form.title.trim(),
        category: form.category,
        status: form.status,
        author: form.author.trim() || '연구실 구성원',
        target: form.target.trim() || '연구실 공유용',
        updatedDate: today,
        content: form.content.trim(),
        aiGenerated: Boolean(editingItem?.aiGenerated),
        aiModel: editingItem?.aiModel || '',
        aiType: editingItem?.aiType || '',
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
            <Lightbulb className="h-3.5 w-3.5" />
            Lab Content Ideas &amp; AI Draft Studio
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            콘텐츠 아이디어 &amp; 초고
          </h2>
          <p className="mt-1 text-sm text-[#5F5558]">
            연구실 세미나 주제, 학회 발표 초고, 학부생용 교육 해설 콘텐츠를 작성하고 공유하는 공간입니다.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setEditingItem(null)
              setIsModalOpen(true)
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#8B1E2D]/30 bg-[#FDF5F6] px-4 py-2.5 text-sm font-semibold text-[#8B1E2D] transition hover:bg-[#8B1E2D] hover:text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>직접 아이디어 작성</span>
          </button>
        )}
      </div>

      {/* ADMIN-ONLY: Gemini 3.5 Flash Lite AI Content Generator Panel */}
      {isAdmin && (
        <div className="rounded-2xl border border-[#E7C6CC] bg-gradient-to-br from-[#FFF9FA] via-white to-[#FDF3F5] p-6 shadow-[0_4px_18px_rgba(139,30,45,0.06)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B1E2D] px-3 py-1 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI 아이디어 · 초고 자동 생성
                </span>
                <span className="rounded-full border border-[#EBCBD1] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#7A303B]">
                  모델: {GEMINI_MODEL}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    geminiApiKey
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {geminiApiKey ? 'API 키 연결됨' : 'API 키 미등록'}
                </span>
              </div>
              <h3 className="mt-2.5 text-lg font-bold text-[#2A181C]">
                연구 주제 또는 기존 Firestore 자료로 AI 초고 만들기
              </h3>
              <p className="mt-1 text-xs text-[#69565A]">
                주제를 직접 입력하거나 데이터베이스에 저장된 기존 연구 자료를 선택해 원하는 형식의 초고를 즉시 생성할 수 있습니다.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenAiSettings}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2C2C8] bg-white px-3 py-1.5 text-xs font-semibold text-[#8B1E2D] transition hover:bg-[#FDF2F4] cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>AI 설정(API 키)</span>
            </button>
          </div>

          {/* Input Options */}
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Option 1: Direct Topic Input */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#3B2E31]">
                ① 연구 주제 / 키워드 직접 입력
              </label>
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="예: 폐섬유 업사이클링 대학원 세미나 주제"
                className="w-full rounded-xl border border-[#E3C8CD] bg-white px-3.5 py-2.5 text-sm text-[#1F242D] placeholder:text-[#9C868A] outline-none focus:border-[#8B1E2D] focus:ring-2 focus:ring-[#8B1E2D]/10"
              />
            </div>

            {/* Option 2: Select Existing Firestore Research Dropdown */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3B2E31]">
                <BookOpen className="h-3.5 w-3.5 text-[#8B1E2D]" />
                <span>② 또는 기존 Firestore 연구 자료에서 선택</span>
              </label>
              <select
                value={selectedRefKey}
                onChange={(e) => setSelectedRefKey(e.target.value)}
                className="w-full rounded-xl border border-[#E3C8CD] bg-white px-3.5 py-2.5 text-sm text-[#1F242D] outline-none focus:border-[#8B1E2D]"
              >
                <option value="">
                  {existingResearchOptions.length > 0
                    ? '-- 선택 안 함 (직접 입력 주제만 사용) --'
                    : '-- 저장된 연구 자료가 아직 없습니다 --'}
                </option>
                {existingResearchOptions.map((opt) => (
                  <option key={opt.refKey} value={opt.refKey}>
                    [{opt.sourceLabel}] {opt.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selected Reference Summary Preview */}
          {selectedRefItem && (
            <div className="mt-3 rounded-xl border border-[#EFE2E4] bg-white/90 px-4 py-3 text-xs text-[#4F4044]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#8B1E2D]">
                  선택된 참고 자료 ({selectedRefItem.sourceLabel}):{' '}
                  {selectedRefItem.title}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedRefKey('')}
                  className="text-[11px] font-semibold text-[#8C7B7E] hover:text-[#8B1E2D] cursor-pointer"
                >
                  선택 해제
                </button>
              </div>
              {selectedRefItem.summary && (
                <p className="mt-1 line-clamp-2 text-[#6B5B5F]">
                  {selectedRefItem.summary}
                </p>
              )}
            </div>
          )}

          {/* Generation Type Selector */}
          <div className="mt-4">
            <label className="mb-2 block text-xs font-semibold text-[#3B2E31]">
              ③ 생성 유형 선택
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {GENERATION_TYPES.map((typeObj) => {
                const isSelected = generationType === typeObj.id
                return (
                  <button
                    key={typeObj.id}
                    type="button"
                    onClick={() => setGenerationType(typeObj.id)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-[#8B1E2D] bg-[#8B1E2D] text-white shadow-sm'
                        : 'border-[#E6D1D5] bg-white text-[#3B2E31] hover:border-[#8B1E2D]/50 hover:bg-[#FDF5F6]'
                    }`}
                  >
                    <p className="text-xs font-bold">{typeObj.id}</p>
                    <p
                      className={`mt-0.5 text-[11px] ${
                        isSelected ? 'text-rose-100' : 'text-[#7A666B]'
                      }`}
                    >
                      {typeObj.desc}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Action Button */}
          <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B1E2D] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] disabled:opacity-60 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Gemini 3.5 Flash Lite 생성 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>AI 초고·아이디어 생성하기</span>
                </>
              )}
            </button>
          </div>

          {/* Friendly Korean Error Message */}
          {aiError && (
            <div className="mt-4 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div>
                  <p className="font-bold">안내</p>
                  <p className="mt-0.5 leading-relaxed">{aiError}</p>
                </div>
              </div>
              {aiErrorNeedsKey && (
                <button
                  type="button"
                  onClick={onOpenAiSettings}
                  className="shrink-0 rounded-lg bg-[#8B1E2D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6E1622] cursor-pointer"
                >
                  API 키 설정 열기
                </button>
              )}
            </div>
          )}

          {/* Generated Result Preview + 1-Click Save to Firestore */}
          {generatedPreview && (
            <div className="mt-5 space-y-4 rounded-2xl border border-[#EBCBD1] bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4E8EA] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-bold text-[#8B1E2D]">
                    AI 생성 결과 미리보기
                  </span>
                  <span className="rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B1E2D]">
                    {generatedPreview.generationType}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGeneratedPreview(null)}
                    className="rounded-lg border border-[#E2D4D6] bg-white px-3 py-1.5 text-xs font-medium text-[#5A4E51] hover:bg-[#FAF7F6] cursor-pointer"
                  >
                    닫기
                  </button>
                  <button
                    type="button"
                    disabled={isSavingDraft}
                    onClick={handleSaveGeneratedToFirestore}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E2D] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#6E1622] disabled:opacity-60 cursor-pointer"
                  >
                    {isSavingDraft ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    <span>Firestore에 저장하기</span>
                  </button>
                </div>
              </div>

              {/* Editable Preview Fields */}
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#6C5E61]">
                    생성된 제목 (저장 전 수정 가능)
                  </label>
                  <input
                    type="text"
                    value={generatedPreview.title}
                    onChange={(e) =>
                      setGeneratedPreview({
                        ...generatedPreview,
                        title: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2 text-sm font-bold text-[#1F242D] outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#6C5E61]">
                    생성된 초고 본문 (저장 전 다듬기 가능)
                  </label>
                  <textarea
                    rows={9}
                    value={generatedPreview.content}
                    onChange={(e) =>
                      setGeneratedPreview({
                        ...generatedPreview,
                        content: e.target.value,
                      })
                    }
                    className="w-full resize-y rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-3 text-sm leading-relaxed text-[#2C2426] outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Category Filter & Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-5 shadow-[0_1px_3px_rgba(139,30,45,0.03)] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {['전체', ...IDEA_CATEGORIES].map((cat) => {
            const isActive = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#8B1E2D] text-white'
                    : 'border border-[#EAE0E1] bg-[#FCF9F9] text-[#4E4245] hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2 text-xs font-semibold text-[#5A4348] transition hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D] cursor-pointer"
            title="작성일 기준 정렬 전환"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#8B1E2D]" />
            <span>
              {sortOrder === 'desc' ? '작성일 최신순' : '작성일 오래된순'}
            </span>
          </button>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7B7E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="제목, 내용, 작성자 검색..."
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

      {/* Saved Ideas List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-[#EAE1DF] bg-white p-6"
            >
              <div className="h-5 w-28 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-6 w-2/3 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-20 rounded-xl bg-[#FAF3F4]" />
            </div>
          ))}
        </div>
      ) : ideas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/90 px-6 py-16 text-center">
          <Lightbulb className="mx-auto h-9 w-9 text-[#A38A8F]" />
          <p className="mt-3 text-base font-semibold text-[#2C2426]">
            저장된 콘텐츠 아이디어나 초고가 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B5F62]">
            {isAdmin
              ? '위 AI 생성 패널로 새 초고를 만들거나, 샘플 아이디어 3건을 먼저 채워 넣을 수 있습니다.'
              : '관리자가 콘텐츠 아이디어와 초고를 등록하면 이곳에서 열람할 수 있습니다.'}
          </p>
          {isAdmin && (
            <button
              type="button"
              disabled={isSeeding}
              onClick={onSeedIdeas}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F9E4E7] disabled:opacity-60 cursor-pointer"
            >
              {isSeeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              <span>샘플 아이디어 3건 채우기</span>
            </button>
          )}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/80 px-6 py-14 text-center">
          <p className="text-sm font-semibold text-[#4A3D40]">
            검색 조건에 맞는 아이디어나 초고가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIdeas.map((idea) => (
            <article
              key={idea.id}
              className="rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.03)] transition hover:border-[#D7B9BE] hover:shadow-[0_8px_22px_rgba(139,30,45,0.07)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#4A1822] px-2.5 py-1 text-xs font-semibold text-white">
                    {idea.category}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_STYLES[idea.status] ||
                      'bg-[#F7F1F2] text-[#4A3D40] border-[#EAE0E1]'
                    }`}
                  >
                    {idea.status || '아이디어'}
                  </span>
                  {idea.aiGenerated && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#EBCBD1] bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B1E2D]">
                      <Sparkles className="h-3 w-3" />
                      AI 생성 ({idea.aiModel || GEMINI_MODEL})
                    </span>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(idea)
                        setIsModalOpen(true)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#5A4E51] hover:bg-[#FDF5F6] hover:text-[#8B1E2D] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>수정</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRequest(idea)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#6B7280] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>삭제</span>
                    </button>
                  </div>
                )}
              </div>

              <h3 className="mt-3 text-lg font-bold text-[#1F242D]">
                {idea.title}
              </h3>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B7280]">
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {idea.author || '연구실 구성원'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Target className="h-3.5 w-3.5" />
                  {idea.target || '연구실 공유용'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {idea.updatedDate ||
                    (typeof idea.updatedAt === 'string' ? idea.updatedAt : '최근 저장')}
                </span>
              </div>

              <div className="mt-4 whitespace-pre-line rounded-xl border border-[#F2E9E8] bg-[#FCF9F9] p-4 text-sm leading-relaxed text-[#3D3538]">
                {idea.content}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Manual Create/Edit Modal (Admin Only) */}
      {isAdmin && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1217]/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE1DF] bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#F2E9E8] bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-[#8B1E2D]">
                {editingItem ? '아이디어·초고 수정' : '새 아이디어·초고 직접 작성'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-[#7A818E] hover:bg-[#F5EEEF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitManual} className="space-y-4 px-6 py-5">
              {formError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm text-rose-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  제목 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="세미나 주제, 학회 발표 초고 또는 교육 해설 제목"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    유형
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  >
                    {IDEA_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    진행 상태
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  >
                    {IDEA_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    작성자
                  </label>
                  <input
                    type="text"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    placeholder="예: 이소희 교수"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    활용 대상 / 일정
                  </label>
                  <input
                    type="text"
                    value={form.target}
                    onChange={(e) => setForm({ ...form, target: e.target.value })}
                    placeholder="예: 1월 랩 세미나, 한국복식학회 발표"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  본문 내용 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={8}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="아이디어 개요 또는 초고 본문을 작성하세요."
                  className="w-full resize-y rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-3 text-sm leading-relaxed outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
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
                  {isSaving ? '저장 중...' : editingItem ? '수정 저장' : '저장하기'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
