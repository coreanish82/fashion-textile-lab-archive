import { useMemo, useState, useEffect } from 'react'
import {
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  Link2,
  Award,
  BookOpen,
  Briefcase,
  FileText,
  Database,
  Loader2,
  ExternalLink,
  X,
} from 'lucide-react'
import { OUTCOME_TYPES } from '../data/sampleData'

const OUTCOME_BADGE = {
  출판논문: 'bg-[#FDF2F4] text-[#8B1E2D] border-[#F0CCD2]',
  학술발표: 'bg-[#FFF3F0] text-[#9E3520] border-[#F2CFC7]',
  연구과제: 'bg-[#4A1822] text-white border-[#4A1822]',
  수상성과: 'bg-[#FBF5EC] text-[#7A542E] border-[#ECDAC2]',
  교육성과: 'bg-[#ECF5F0] text-[#1F5E43] border-[#CBE5D7]',
  전시성과: 'bg-[#F5F0FA] text-[#5B357A] border-[#DFD0EE]',
  연구성과: 'bg-[#F4ECEB] text-[#5E3A40] border-[#E3CFD3]',
}

const EMPTY_FORM = {
  level: '학부',
  code: '',
  title: '',
  semester: '',
  summary: '',
  keywordsInput: '',
  linkedOutcomes: [],
}

export default function CoursesSection({
  courses,
  projects,
  publications,
  loading,
  isAdmin,
  isSaving,
  isSeeding,
  onSaveCourse,
  onDeleteRequest,
  onSeedCourses,
  onNavigateTab,
}) {
  const [activeLevel, setActiveLevel] = useState('전체')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [newOutcome, setNewOutcome] = useState({
    type: '수상성과',
    title: '',
    url: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (isModalOpen) {
      if (editingItem) {
        setForm({
          level: editingItem.level || '학부',
          code: editingItem.code || '',
          title: editingItem.title || '',
          semester: editingItem.semester || '',
          summary: editingItem.summary || '',
          keywordsInput: (editingItem.keywords || []).join(', '),
          linkedOutcomes: editingItem.linkedOutcomes
            ? [...editingItem.linkedOutcomes]
            : [],
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setNewOutcome({ type: '수상성과', title: '', url: '' })
      setError('')
    }
  }, [isModalOpen, editingItem])

  const undergradCourses = useMemo(
    () => courses.filter((c) => c.level === '학부'),
    [courses],
  )
  const gradCourses = useMemo(
    () => courses.filter((c) => c.level === '대학원'),
    [courses],
  )

  const handleAddCustomOutcome = () => {
    if (!newOutcome.title.trim()) return
    let safeUrl = newOutcome.url.trim()
    if (safeUrl && !/^https?:\/\//i.test(safeUrl)) {
      safeUrl = `https://${safeUrl}`
    }
    setForm((prev) => ({
      ...prev,
      linkedOutcomes: [
        ...prev.linkedOutcomes,
        {
          type: newOutcome.type,
          title: newOutcome.title.trim(),
          url: safeUrl,
        },
      ],
    }))
    setNewOutcome({ type: '수상성과', title: '', url: '' })
  }

  const handleLinkExistingItem = (type, title, url = '') => {
    setForm((prev) => {
      if (prev.linkedOutcomes.some((o) => o.title === title)) return prev
      return {
        ...prev,
        linkedOutcomes: [...prev.linkedOutcomes, { type, title, url }],
      }
    })
  }

  const handleRemoveOutcome = (idx) => {
    setForm((prev) => ({
      ...prev,
      linkedOutcomes: prev.linkedOutcomes.filter((_, i) => i !== idx),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('강의명을 입력해 주세요.')
      return
    }
    if (!form.summary.trim()) {
      setError('강의 소개를 입력해 주세요.')
      return
    }

    const keywords = form.keywordsInput
      .split(',')
      .map((k) => k.replace(/^#/, '').trim())
      .filter(Boolean)

    const ok = await onSaveCourse(
      {
        level: form.level,
        code: form.code.trim() || (form.level === '학부' ? 'FASH' : 'TEXT'),
        title: form.title.trim(),
        semester: form.semester.trim() || form.level,
        summary: form.summary.trim(),
        keywords: keywords.length > 0 ? Array.from(new Set(keywords)) : ['의류학'],
        linkedOutcomes: form.linkedOutcomes,
      },
      editingItem?.id || null,
    )

    if (ok) {
      setIsModalOpen(false)
      setEditingItem(null)
    }
  }

  const renderCourseCard = (course, idx) => (
    <article
      key={course.id}
      className="flex flex-col justify-between rounded-2xl border border-[#EAE1DF] bg-white p-5 shadow-[0_1px_3px_rgba(139,30,45,0.03)] transition hover:-translate-y-0.5 hover:border-[#D7B9BE] hover:shadow-[0_10px_22px_rgba(139,30,45,0.07)]"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                course.level === '학부'
                  ? 'bg-[#FDF2F4] text-[#8B1E2D]'
                  : 'bg-[#4A1822] text-white'
              }`}
            >
              {course.level} {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="rounded bg-[#F7F1F2] px-2 py-0.5 text-[11px] font-semibold text-[#5E4E52]">
              {course.code}
            </span>
            <span className="text-[11px] text-[#7D6E71]">{course.semester}</span>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => {
                  setEditingItem(course)
                  setIsModalOpen(true)
                }}
                className="rounded-lg p-1.5 text-[#5A4E51] hover:bg-[#FDF5F6] hover:text-[#8B1E2D] cursor-pointer"
                aria-label="강의 수정"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteRequest(course)}
                className="rounded-lg p-1.5 text-[#6B7280] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                aria-label="강의 삭제"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <h4 className="mt-3 text-base font-bold text-[#1F242D]">
          {course.title}
        </h4>
        <p className="mt-1.5 text-xs leading-relaxed text-[#525A68]">
          {course.summary}
        </p>

        <div className="mt-3 flex flex-wrap gap-1">
          {(course.keywords || []).map((kw) => (
            <span
              key={kw}
              className="rounded-full bg-[#F7F1F2] px-2 py-0.5 text-[11px] font-medium text-[#5A4348]"
            >
              #{kw}
            </span>
          ))}
        </div>
      </div>

      {/* Linked Outcomes */}
      <div className="mt-4 rounded-xl border border-[#F2E9E8] bg-[#FCF9F9] p-3.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#8B1E2D]">
          <Link2 className="h-3.5 w-3.5" />
          <span>연결된 연구·교육 성과</span>
        </div>

        {course.linkedOutcomes?.length > 0 ? (
          <ul className="mt-2 space-y-2">
            {course.linkedOutcomes.map((out, oIdx) => (
              <li
                key={oIdx}
                className="flex items-start justify-between gap-2 text-xs"
              >
                <div className="flex items-start gap-1.5">
                  <span
                    className={`mt-0.5 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                      OUTCOME_BADGE[out.type] ||
                      'bg-white text-[#4A3D40] border-[#E2D4D6]'
                    }`}
                  >
                    {out.type}
                  </span>
                  {out.url ? (
                    <a
                      href={out.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="leading-snug text-[#3B2E31] underline-offset-2 hover:text-[#8B1E2D] hover:underline"
                    >
                      {out.title}
                      <ExternalLink className="ml-1 inline h-3 w-3" />
                    </a>
                  ) : out.type === '연구과제' ? (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('projects')}
                      className="text-left leading-snug text-[#3B2E31] hover:text-[#8B1E2D] hover:underline cursor-pointer"
                    >
                      {out.title}
                    </button>
                  ) : out.type === '출판논문' ? (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('publications')}
                      className="text-left leading-snug text-[#3B2E31] hover:text-[#8B1E2D] hover:underline cursor-pointer"
                    >
                      {out.title}
                    </button>
                  ) : out.type === '학술발표' ? (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('presentations')}
                      className="text-left leading-snug text-[#3B2E31] hover:text-[#8B1E2D] hover:underline cursor-pointer"
                    >
                      {out.title}
                    </button>
                  ) : (
                    <span className="leading-snug text-[#3B2E31]">
                      {out.title}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-[11px] text-[#968689]">
            연결된 성과가 아직 없습니다.
          </p>
        )}
      </div>
    </article>
  )

  return (
    <section className="space-y-6">
      {/* Intro Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.04)] sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3 py-1 text-xs font-semibold text-[#8B1E2D]">
            <GraduationCap className="h-3.5 w-3.5" />
            Undergraduate &amp; Graduate Curriculum
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            학부 · 대학원 강의 및 연계 성과
          </h2>
          <p className="mt-1 text-sm text-[#5F5558]">
            학부 전공(6과목)과 대학원 심화 과정(8과목) 교과목을 소개하고, 수업과 연계된 연구과제·출판논문·수상 성과를 연결해 보여줍니다.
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
            <span>새 강의 추가</span>
          </button>
        )}
      </div>

      {/* Level Switcher */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EAE1DF] bg-white p-4 shadow-[0_1px_3px_rgba(139,30,45,0.03)]">
        {[
          { id: '전체', label: `전체 강의 (${courses.length})` },
          { id: '학부', label: `학부 과정 (${undergradCourses.length}과목)` },
          { id: '대학원', label: `대학원 과정 (${gradCourses.length}과목)` },
        ].map((tab) => {
          const isActive = activeLevel === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveLevel(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-[#8B1E2D] text-white shadow-xs'
                  : 'border border-[#EAE0E1] bg-[#FCF9F9] text-[#4E4245] hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-[#EAE1DF] bg-white p-5"
            >
              <div className="h-4 w-24 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-5 w-2/3 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-16 rounded bg-[#FAF3F4]" />
            </div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/90 px-6 py-16 text-center">
          <GraduationCap className="mx-auto h-9 w-9 text-[#A38A8F]" />
          <p className="mt-3 text-base font-semibold text-[#2C2426]">
            등록된 강의가 아직 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B5F62]">
            {isAdmin
              ? '학부 6과목 + 대학원 8과목 기본 구성을 한 번에 채워 넣은 뒤, 교수님 실제 과목명으로 바로 수정해 보세요!'
              : '관리자가 학부 및 대학원 강의를 등록하면 이곳에 표시됩니다.'}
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
                <span>직접 강의 추가</span>
              </button>
              <button
                type="button"
                disabled={isSeeding}
                onClick={onSeedCourses}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F9E4E7] disabled:opacity-60 cursor-pointer"
              >
                {isSeeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                <span>학부 6과목 + 대학원 8과목 샘플 채우기</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Undergraduate Block */}
          {(activeLevel === '전체' || activeLevel === '학부') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#EAE1DF] pb-2.5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[#8B1E2D]" />
                  <h3 className="text-lg font-bold text-[#1F242D]">
                    학부 강의{' '}
                    <span className="text-sm font-semibold text-[#8B1E2D]">
                      ({undergradCourses.length}과목)
                    </span>
                  </h3>
                </div>
              </div>
              {undergradCourses.length === 0 ? (
                <p className="text-sm text-[#7D6E71]">등록된 학부 강의가 없습니다.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {undergradCourses.map((course, idx) =>
                    renderCourseCard(course, idx),
                  )}
                </div>
              )}
            </div>
          )}

          {/* Graduate Block */}
          {(activeLevel === '전체' || activeLevel === '대학원') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#EAE1DF] pb-2.5">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-[#4A1822]" />
                  <h3 className="text-lg font-bold text-[#1F242D]">
                    대학원 강의{' '}
                    <span className="text-sm font-semibold text-[#8B1E2D]">
                      ({gradCourses.length}과목)
                    </span>
                  </h3>
                </div>
              </div>
              {gradCourses.length === 0 ? (
                <p className="text-sm text-[#7D6E71]">등록된 대학원 강의가 없습니다.</p>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2">
                  {gradCourses.map((course, idx) =>
                    renderCourseCard(course, idx),
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Course Add/Edit Modal */}
      {isAdmin && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1217]/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE1DF] bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#F2E9E8] bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-[#8B1E2D]">
                {editingItem ? '강의 및 연계 성과 수정' : '새 강의 등록'}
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
                    과정 구분
                  </label>
                  <select
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  >
                    <option value="학부">학부</option>
                    <option value="대학원">대학원</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    학수번호
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="예: FASH 305"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                    개설 학년/학기
                  </label>
                  <input
                    type="text"
                    value={form.semester}
                    onChange={(e) =>
                      setForm({ ...form, semester: e.target.value })
                    }
                    placeholder="예: 3학년 · 1학기"
                    className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  교과목명 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 기능성·스마트 의류소재"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  강의 소개 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="교과목의 학습 목표와 주요 내용을 소개해 주세요."
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                  핵심 키워드 (쉼표 구분)
                </label>
                <input
                  type="text"
                  value={form.keywordsInput}
                  onChange={(e) =>
                    setForm({ ...form, keywordsInput: e.target.value })
                  }
                  placeholder="천연염색, 기능성소재, 캡스톤"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>

              {/* Linked Outcomes Builder */}
              <div className="space-y-3 rounded-xl border border-[#F0DFE2] bg-[#FCF7F8] p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#8B1E2D]">
                  <Link2 className="h-3.5 w-3.5" />
                  <span>관련 성과 연결 (연구과제 · 출판논문 · 수상/교육 성과)</span>
                </div>

                {/* Quick link from existing DB projects & publications */}
                {(projects.length > 0 || publications.length > 0) && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium text-[#6C5E61]">
                      등록된 연구과제·출판논문 클릭하여 바로 연결:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            handleLinkExistingItem('연구과제', p.title, p.linkUrl || '')
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-[#E3C8CD] bg-white px-2.5 py-1 text-[11px] font-medium text-[#4A1822] hover:bg-[#FDF2F4] cursor-pointer"
                        >
                          <Briefcase className="h-3 w-3 text-[#8B1E2D]" />
                          <span className="max-w-[200px] truncate">{p.title}</span>
                        </button>
                      ))}
                      {publications.map((pub) => (
                        <button
                          key={pub.id}
                          type="button"
                          onClick={() =>
                            handleLinkExistingItem('출판논문', pub.title, pub.linkUrl || '')
                          }
                          className="inline-flex items-center gap-1 rounded-full border border-[#E3C8CD] bg-white px-2.5 py-1 text-[11px] font-medium text-[#8B1E2D] hover:bg-[#FDF2F4] cursor-pointer"
                        >
                          <FileText className="h-3 w-3" />
                          <span className="max-w-[200px] truncate">{pub.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Custom outcome input */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <select
                    value={newOutcome.type}
                    onChange={(e) =>
                      setNewOutcome({ ...newOutcome, type: e.target.value })
                    }
                    className="sm:col-span-3 rounded-lg border border-[#E2D4D6] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#8B1E2D]"
                  >
                    {OUTCOME_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newOutcome.title}
                    onChange={(e) =>
                      setNewOutcome({ ...newOutcome, title: e.target.value })
                    }
                    placeholder="연결할 성과 제목 (예: 학부생 공모전 최우수상)"
                    className="sm:col-span-5 rounded-lg border border-[#E2D4D6] bg-white px-3 py-2 text-xs outline-none focus:border-[#8B1E2D]"
                  />
                  <input
                    type="url"
                    value={newOutcome.url}
                    onChange={(e) =>
                      setNewOutcome({ ...newOutcome, url: e.target.value })
                    }
                    placeholder="링크 (선택)"
                    className="sm:col-span-2 rounded-lg border border-[#E2D4D6] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#8B1E2D]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomOutcome}
                    className="sm:col-span-2 rounded-lg bg-[#8B1E2D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#6E1622] cursor-pointer"
                  >
                    + 추가
                  </button>
                </div>

                {/* Current linked outcomes list */}
                {form.linkedOutcomes.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {form.linkedOutcomes.map((out, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#EFE2E4] bg-white px-3 py-2 text-xs"
                      >
                        <span className="truncate">
                          <strong className="text-[#8B1E2D]">[{out.type}]</strong>{' '}
                          {out.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveOutcome(idx)}
                          className="shrink-0 text-[#8C7B7E] hover:text-rose-600 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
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
                  {isSaving ? '저장 중...' : editingItem ? '수정 저장' : '강의 등록'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
