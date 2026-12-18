import { useMemo, useState, useEffect } from 'react'
import {
  Briefcase,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Calendar,
  Building2,
  Users,
  Award,
  Database,
  Loader2,
  X,
  ArrowDownUp,
} from 'lucide-react'
import { PROJECT_STATUSES } from '../data/sampleData'
import { sortItemsByDate } from '../utils/sortByDate'

const STATUS_BADGE = {
  '진행 중': 'bg-[#FDF2F4] text-[#8B1E2D] border-[#F0CCD2]',
  완료: 'bg-[#ECF5F0] text-[#1F5E43] border-[#CBE5D7]',
  '기획 중': 'bg-[#FBF5EC] text-[#7A542E] border-[#ECDAC2]',
}

const EMPTY_FORM = {
  title: '',
  agency: '',
  period: '',
  role: '연구책임자 (PI)',
  members: '',
  status: '진행 중',
  progress: 50,
  summary: '',
  outcomes: '',
  tagsInput: '',
  linkUrl: '',
  linkLabel: '과제 자료 열기',
}

export default function ProjectsSection({
  projects,
  loading,
  isAdmin,
  isSaving,
  isSeeding,
  onSaveProject,
  onDeleteRequest,
  onSeedProjects,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('전체')
  const [sortOrder, setSortOrder] = useState('desc')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isModalOpen) {
      if (editingItem) {
        setForm({
          title: editingItem.title || '',
          agency: editingItem.agency || '',
          period: editingItem.period || '',
          role: editingItem.role || '연구책임자 (PI)',
          members: editingItem.members || '',
          status: editingItem.status || '진행 중',
          progress: Number(editingItem.progress ?? 50),
          summary: editingItem.summary || '',
          outcomes: editingItem.outcomes || '',
          tagsInput: (editingItem.tags || []).join(', '),
          linkUrl: editingItem.linkUrl || '',
          linkLabel: editingItem.linkLabel || '과제 자료 열기',
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setError('')
    }
  }, [isModalOpen, editingItem])

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = projects.filter((p) => {
      const matchesStatus =
        selectedStatus === '전체' || p.status === selectedStatus
      const matchesQuery =
        !q ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.agency || '').toLowerCase().includes(q) ||
        (p.summary || '').toLowerCase().includes(q) ||
        (p.members || '').toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      return matchesStatus && matchesQuery
    })
    return sortItemsByDate(filtered, (p) => p.period, sortOrder)
  }, [projects, searchQuery, selectedStatus, sortOrder])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('연구과제명을 입력해 주세요.')
      return
    }
    if (!form.summary.trim()) {
      setError('과제 개요를 입력해 주세요.')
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

    const ok = await onSaveProject(
      {
        title: form.title.trim(),
        agency: form.agency.trim() || '교내/외 연구지원사업',
        period: form.period.trim() || '수행 기간 미정',
        role: form.role.trim() || '연구책임자',
        members: form.members.trim() || '연구실 구성원',
        status: form.status,
        progress: Math.min(100, Math.max(0, Number(form.progress) || 0)),
        summary: form.summary.trim(),
        outcomes: form.outcomes.trim(),
        tags: tags.length > 0 ? Array.from(new Set(tags)) : ['연구과제'],
        linkUrl: safeUrl,
        linkLabel: form.linkLabel.trim() || '과제 자료 열기',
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
      {/* Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.04)] sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3 py-1 text-xs font-semibold text-[#8B1E2D]">
            <Briefcase className="h-3.5 w-3.5" />
            Funded Research Projects
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            연구과제(프로젝트) 수행
          </h2>
          <p className="mt-1 text-sm text-[#5F5558]">
            현재 연구실에서 수행 중인 국가연구과제, 산학협력 및 융합 프로젝트의 진행 현황과 주요 성과를 관리합니다.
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
            <span>새 연구과제 추가</span>
          </button>
        )}
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-5 shadow-[0_1px_3px_rgba(139,30,45,0.03)] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {['전체', ...PROJECT_STATUSES].map((st) => {
            const isActive = selectedStatus === st
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStatus(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#8B1E2D] text-white'
                    : 'border border-[#EAE0E1] bg-[#FCF9F9] text-[#4E4245] hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
                }`}
              >
                {st}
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
            title="과제 시작일 기준 정렬 전환"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#8B1E2D]" />
            <span>
              {sortOrder === 'desc' ? '수행기간 최신순' : '수행기간 오래된순'}
            </span>
          </button>

          <div className="relative w-full md:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7B7E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="과제명, 지원기관, 연구원 검색..."
            className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] py-2 pl-9 pr-9 text-sm text-[#1F242D] placeholder:text-[#968689] outline-none transition focus:border-[#8B1E2D] focus:bg-white"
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

      {/* Project List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-[#EAE1DF] bg-white p-6"
            >
              <div className="h-5 w-32 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-6 w-2/3 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-16 w-full rounded bg-[#FAF3F4]" />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/90 px-6 py-16 text-center">
          <Briefcase className="mx-auto h-9 w-9 text-[#A38A8F]" />
          <p className="mt-3 text-base font-semibold text-[#2C2426]">
            등록된 연구과제가 아직 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B5F62]">
            {isAdmin
              ? '현재 수행 중인 과제 3건을 샘플로 먼저 채워 넣은 뒤, 교수님 과제명으로 바로 수정하실 수 있습니다.'
              : '관리자가 수행 중인 연구과제를 등록하면 이곳에 표시됩니다.'}
          </p>
          {isAdmin && (
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null)
                  setIsModalOpen(true)
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B1E2D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6E1622] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>직접 과제 등록</span>
              </button>
              <button
                type="button"
                disabled={isSeeding}
                onClick={onSeedProjects}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] transition hover:bg-[#F9E4E7] disabled:opacity-60 cursor-pointer"
              >
                {isSeeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                <span>수행 과제 샘플 3건 채우기</span>
              </button>
            </div>
          )}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/80 px-6 py-14 text-center">
          <p className="text-sm font-semibold text-[#4A3D40]">
            검색 조건에 맞는 연구과제가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredProjects.map((project, index) => (
            <article
              key={project.id}
              className="rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.04)] transition hover:border-[#D7B9BE] hover:shadow-[0_10px_24px_rgba(139,30,45,0.07)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#8B1E2D] px-2.5 py-1 text-xs font-bold text-white">
                    과제 {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE[project.status] ||
                      'bg-[#F7F1F2] text-[#4A3D40] border-[#EAE0E1]'
                    }`}
                  >
                    {project.status}
                  </span>
                  <span className="rounded-full bg-[#F7F1F2] px-2.5 py-0.5 text-xs font-medium text-[#5A4B4F]">
                    {project.role}
                  </span>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(project)
                        setIsModalOpen(true)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#5A4E51] transition hover:border-[#E8D5D8] hover:bg-[#FDF5F6] hover:text-[#8B1E2D] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>수정</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRequest(project)}
                      className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#6B7280] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>삭제</span>
                    </button>
                  </div>
                )}
              </div>

              <h3 className="mt-3.5 text-lg font-bold leading-snug text-[#1F242D] sm:text-xl">
                {project.title}
              </h3>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#64575A]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#4A3B3F]">
                  <Building2 className="h-3.5 w-3.5 text-[#8B1E2D]" />
                  {project.agency}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#8C7B7E]" />
                  {project.period}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#8C7B7E]" />
                  {project.members}
                </span>
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-[#454D5B]">
                {project.summary}
              </p>

              {/* Progress bar + Outcomes */}
              <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-[#F2E9E8] bg-[#FCF9F9] p-4 md:grid-cols-5">
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#5A4B4F]">
                    <span>과제 진행률</span>
                    <span className="text-[#8B1E2D]">{project.progress ?? 0}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFE4E6]">
                    <div
                      className="h-full rounded-full bg-[#8B1E2D] transition-all duration-300"
                      style={{ width: `${project.progress ?? 0}%` }}
                    />
                  </div>
                </div>

                <div className="md:col-span-3 md:border-l md:border-[#EFE4E6] md:pl-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D]">
                    <Award className="h-3.5 w-3.5" />
                    <span>주요 연구 성과 및 산출물</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#463B3E]">
                    {project.outcomes || '성과를 기록해 주세요.'}
                  </p>
                </div>
              </div>

              {/* Footer: Tags & External link */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {(project.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#F7F1F2] px-2.5 py-1 text-xs font-medium text-[#5A4348]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {project.linkUrl && (
                  <a
                    href={project.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D] underline-offset-4 hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{project.linkLabel || '과제 자료 열기'}</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Project Add/Edit Modal */}
      {isAdmin && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1217]/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE1DF] bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#F2E9E8] bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-[#8B1E2D]">
                {editingItem ? '연구과제 수정' : '새 연구과제 등록'}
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

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  연구과제명 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="수행 중인 연구과제 제목을 입력하세요"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    지원기관 / 발주처
                  </label>
                  <input
                    type="text"
                    value={form.agency}
                    onChange={(e) => setForm({ ...form, agency: e.target.value })}
                    placeholder="예: 한국연구재단 (NRF)"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    수행 기간
                  </label>
                  <input
                    type="text"
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                    placeholder="예: 2025.03 ~ 2028.02"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    역할
                  </label>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="연구책임자 (PI)"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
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
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    진행률 ({form.progress}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={form.progress}
                    onChange={(e) =>
                      setForm({ ...form, progress: Number(e.target.value) })
                    }
                    className="mt-2.5 w-full accent-[#8B1E2D]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  참여 연구원
                </label>
                <input
                  type="text"
                  value={form.members}
                  onChange={(e) => setForm({ ...form, members: e.target.value })}
                  placeholder="예: 이소희 교수, 박준영 박사과정, 김민지 석사과정"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  과제 개요 및 목표 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="과제의 핵심 연구 목표와 내용을 정리해 주세요."
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  주요 연구 성과 / 산출물
                </label>
                <input
                  type="text"
                  value={form.outcomes}
                  onChange={(e) => setForm({ ...form, outcomes: e.target.value })}
                  placeholder="예: SCI 논문 2편, 특허 출원 1건, 시제품 제작"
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
                    placeholder="기능성섬유, 천연염색, 산학협력"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    외부 자료 링크 (Google Drive 등)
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
                  {isSaving ? '저장 중...' : editingItem ? '수정 저장' : '과제 등록'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
