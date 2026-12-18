import { useMemo, useState, useEffect } from 'react'
import {
  Presentation,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Calendar,
  MapPin,
  Users,
  Award,
  Globe,
  Building2,
  Tag,
  Database,
  Loader2,
  X,
  ArrowDownUp,
} from 'lucide-react'
import { PRESENTATION_SCOPES, PRESENTATION_FORMATS } from '../data/sampleData'
import { sortItemsByDate } from '../utils/sortByDate'

const FORMAT_BADGE = {
  구두발표: 'bg-[#FDF2F4] text-[#8B1E2D] border-[#F0CCD2]',
  포스터발표: 'bg-[#F7F1F2] text-[#5A4348] border-[#E6D6D9]',
  초청강연: 'bg-[#FBF5EC] text-[#7A542E] border-[#ECDAC2]',
}

const EMPTY_FORM = {
  scope: '국내 학술대회',
  format: '구두발표',
  title: '',
  conference: '',
  date: new Date().toISOString().slice(0, 10),
  location: '',
  presenters: '',
  award: '',
  summary: '',
  tagsInput: '',
  linkUrl: '',
}

export default function PresentationsSection({
  presentations,
  loading,
  isAdmin,
  isSaving,
  isSeeding,
  onSavePresentation,
  onDeleteRequest,
  onSeedPresentations,
}) {
  const [selectedScope, setSelectedScope] = useState('전체')
  const [selectedFormat, setSelectedFormat] = useState('전체')
  const [selectedTag, setSelectedTag] = useState('전체')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('desc')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isModalOpen) {
      if (editingItem) {
        setForm({
          scope: editingItem.scope || '국내 학술대회',
          format: editingItem.format || '구두발표',
          title: editingItem.title || '',
          conference: editingItem.conference || '',
          date: editingItem.date || new Date().toISOString().slice(0, 10),
          location: editingItem.location || '',
          presenters: editingItem.presenters || '',
          award: editingItem.award || '',
          summary: editingItem.summary || '',
          tagsInput: (editingItem.tags || []).join(', '),
          linkUrl: editingItem.linkUrl || '',
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setError('')
    }
  }, [isModalOpen, editingItem])

  const allTags = useMemo(() => {
    const set = new Set()
    presentations.forEach((p) => (p.tags || []).forEach((t) => set.add(t)))
    return ['전체', ...Array.from(set)]
  }, [presentations])

  const filteredPresentations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = presentations.filter((p) => {
      const matchesScope =
        selectedScope === '전체' || p.scope === selectedScope
      const matchesFormat =
        selectedFormat === '전체' || p.format === selectedFormat
      const matchesTag =
        selectedTag === '전체' || (p.tags || []).includes(selectedTag)
      const matchesQuery =
        !q ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.conference || '').toLowerCase().includes(q) ||
        (p.presenters || '').toLowerCase().includes(q) ||
        (p.summary || '').toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (p.award || '').toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      return matchesScope && matchesFormat && matchesTag && matchesQuery
    })
    return sortItemsByDate(filtered, (p) => p.date, sortOrder)
  }, [presentations, selectedScope, selectedFormat, selectedTag, searchQuery, sortOrder])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('발표 제목을 입력해 주세요.')
      return
    }
    if (!form.conference.trim()) {
      setError('학술대회명을 입력해 주세요.')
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

    const ok = await onSavePresentation(
      {
        scope: form.scope,
        format: form.format,
        title: form.title.trim(),
        conference: form.conference.trim(),
        date: form.date || new Date().toISOString().slice(0, 10),
        location: form.location.trim(),
        presenters: form.presenters.trim() || '연구실 구성원',
        award: form.award.trim(),
        summary: form.summary.trim(),
        tags: tags.length > 0 ? Array.from(new Set(tags)) : ['학술발표'],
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
            <Presentation className="h-3.5 w-3.5" />
            Academic Conference Presentations
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            국내 · 국제 학술발표
          </h2>
          <p className="mt-1 text-sm text-[#5F5558]">
            국내외 학술대회 구두발표, 포스터발표, 초청강연 및 수상 실적을 체계적으로 기록하고 공유합니다.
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
            <span>새 학술발표 등록</span>
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="space-y-3.5 rounded-2xl border border-[#EAE1DF] bg-white p-5 shadow-[0_1px_3px_rgba(139,30,45,0.03)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {['전체', ...PRESENTATION_SCOPES].map((sc) => {
              const active = selectedScope === sc
              return (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setSelectedScope(sc)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#8B1E2D] text-white'
                      : 'border border-[#EAE0E1] bg-[#FCF9F9] text-[#4E4245] hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
                  }`}
                >
                  {sc}
                </button>
              )
            })}

            <div className="flex items-center gap-1 rounded-full border border-[#EAE0E1] bg-[#FCF9F9] p-0.5">
              {['전체', ...PRESENTATION_FORMATS].map((fmt) => {
                const active = selectedFormat === fmt
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setSelectedFormat(fmt)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#4A1822] text-white'
                        : 'text-[#6C5E61] hover:text-[#8B1E2D]'
                    }`}
                  >
                    {fmt === '전체' ? '형식 전체' : fmt}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2 text-xs font-semibold text-[#5A4348] transition hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D] cursor-pointer"
              title="실제 발표일 기준 정렬 전환"
            >
              <ArrowDownUp className="h-3.5 w-3.5 text-[#8B1E2D]" />
              <span>
                {sortOrder === 'desc' ? '발표일 최신순' : '발표일 오래된순'}
              </span>
            </button>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7B7E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="발표 제목, 학회명, 발표자 검색..."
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
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-[#6C5E61]">
            <Tag className="h-3.5 w-3.5" />
            키워드
          </span>
          {allTags.map((tag) => {
            const active = selectedTag === tag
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
                  active
                    ? 'bg-[#8B1E2D] text-white'
                    : 'bg-[#F7F1F2] text-[#4E4245] hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
                }`}
              >
                {tag === '전체' ? '전체 보기' : `#${tag}`}
              </button>
            )
          })}
        </div>
      </div>

      {/* Presentation Cards */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-[#EAE1DF] bg-white p-6"
            >
              <div className="h-5 w-36 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-6 w-3/4 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-14 rounded bg-[#FAF3F4]" />
            </div>
          ))}
        </div>
      ) : presentations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/90 px-6 py-16 text-center">
          <Presentation className="mx-auto h-9 w-9 text-[#A38A8F]" />
          <p className="mt-3 text-base font-semibold text-[#2C2426]">
            등록된 학술발표가 아직 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B5F62]">
            {isAdmin
              ? '국내·국제 학술발표를 직접 등록하거나 샘플 4건을 채워 넣고 수정하실 수 있습니다.'
              : '관리자가 학술발표 실적을 등록하면 이곳에 공개됩니다.'}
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
                <span>직접 발표 등록</span>
              </button>
              <button
                type="button"
                disabled={isSeeding}
                onClick={onSeedPresentations}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F9E4E7] disabled:opacity-60 cursor-pointer"
              >
                {isSeeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                <span>학술발표 샘플 4건 채우기</span>
              </button>
            </div>
          )}
        </div>
      ) : filteredPresentations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/80 px-6 py-14 text-center">
          <p className="text-sm font-semibold text-[#4A3D40]">
            검색 조건에 맞는 학술발표가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPresentations.map((pres) => {
            const isIntl = pres.scope === '국제 학술대회'
            return (
              <article
                key={pres.id}
                className="rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.03)] transition hover:border-[#D7B9BE] hover:shadow-[0_10px_24px_rgba(139,30,45,0.07)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                        isIntl
                          ? 'bg-[#8B1E2D] text-white'
                          : 'bg-[#4A1822] text-white'
                      }`}
                    >
                      {isIntl ? (
                        <Globe className="h-3.5 w-3.5" />
                      ) : (
                        <Building2 className="h-3.5 w-3.5" />
                      )}
                      {pres.scope}
                    </span>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        FORMAT_BADGE[pres.format] ||
                        'bg-[#F7F1F2] text-[#5A4348] border-[#E6D6D9]'
                      }`}
                    >
                      {pres.format}
                    </span>

                    {pres.award && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        <Award className="h-3.5 w-3.5 text-amber-600" />
                        {pres.award}
                      </span>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(pres)
                          setIsModalOpen(true)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#5A4E51] hover:bg-[#FDF5F6] hover:text-[#8B1E2D] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>수정</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(pres)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#6B7280] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>삭제</span>
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-[#1F242D]">
                  {pres.title}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64575A]">
                  <span className="font-semibold text-[#8B1E2D]">
                    {pres.conference}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#8C7B7E]" />
                    {pres.date}
                  </span>
                  {pres.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#8C7B7E]" />
                      {pres.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#8C7B7E]" />
                    {pres.presenters}
                  </span>
                </div>

                {pres.summary && (
                  <p className="mt-3 rounded-xl border border-[#F2E9E8] bg-[#FCF9F9] p-3.5 text-sm leading-relaxed text-[#454D5B]">
                    {pres.summary}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {(pres.tags || []).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(tag)}
                        className="rounded-full bg-[#FDF2F4] px-2.5 py-1 text-xs font-medium text-[#8B1E2D] hover:bg-[#8B1E2D] hover:text-white transition cursor-pointer"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  {pres.linkUrl && (
                    <a
                      href={pres.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D] underline-offset-4 hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>발표자료·포스터 열기</span>
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Presentation Add/Edit Modal */}
      {isAdmin && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1217]/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE1DF] bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#F2E9E8] bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-[#8B1E2D]">
                {editingItem ? '학술발표 수정' : '새 학술발표 등록'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-[#7A818E] hover:bg-[#F5EEEF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    학술대회 구분
                  </label>
                  <select
                    value={form.scope}
                    onChange={(e) => setForm({ ...form, scope: e.target.value })}
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  >
                    {PRESENTATION_SCOPES.map((sc) => (
                      <option key={sc} value={sc}>
                        {sc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    발표 형식
                  </label>
                  <select
                    value={form.format}
                    onChange={(e) => setForm({ ...form, format: e.target.value })}
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  >
                    {PRESENTATION_FORMATS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    발표일
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  발표 제목 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="학술대회 발표 제목을 입력하세요"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    학술대회명 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.conference}
                    onChange={(e) =>
                      setForm({ ...form, conference: e.target.value })
                    }
                    placeholder="예: 2026 한국의류학회 춘계학술대회"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    개최 장소
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="예: 서울대학교 / Long Beach, USA"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    발표자 및 저자
                  </label>
                  <input
                    type="text"
                    value={form.presenters}
                    onChange={(e) =>
                      setForm({ ...form, presenters: e.target.value })
                    }
                    placeholder="예: 김민지 석사과정, 이소희 교수*"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    수상 내역 (선택)
                  </label>
                  <input
                    type="text"
                    value={form.award}
                    onChange={(e) => setForm({ ...form, award: e.target.value })}
                    placeholder="예: 우수 구두발표상 (없으면 비워두기)"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  발표 요약 / 초록
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="핵심 발표 내용과 주요 피드백을 간략히 정리하세요."
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    키워드 태그 (쉼표 구분)
                  </label>
                  <input
                    type="text"
                    value={form.tagsInput}
                    onChange={(e) =>
                      setForm({ ...form, tagsInput: e.target.value })
                    }
                    placeholder="천연염색, 한국의류학회, 구두발표"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    발표자료 링크 (Google Drive / 프로시딩 URL)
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
                  {isSaving ? '저장 중...' : editingItem ? '수정 저장' : '학술발표 등록'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
