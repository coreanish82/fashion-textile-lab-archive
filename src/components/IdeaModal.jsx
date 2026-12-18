import { useState, useEffect } from 'react'
import { X, Sparkles } from 'lucide-react'
import { IDEA_CATEGORIES, IDEA_STATUSES } from '../data/sampleData'

const EMPTY_FORM = {
  title: '',
  category: IDEA_CATEGORIES[0],
  status: IDEA_STATUSES[0],
  author: '',
  target: '',
  content: '',
}

export default function IdeaModal({
  isOpen,
  initialData,
  isSaving = false,
  onSave,
  onClose,
  onAiBadgeClick,
}) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setForm({
          title: initialData.title || '',
          category: initialData.category || IDEA_CATEGORIES[0],
          status: initialData.status || IDEA_STATUSES[0],
          author: initialData.author || '',
          target: initialData.target || '',
          content: initialData.content || '',
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setError('')
    }
  }, [isOpen, initialData])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('아이디어 또는 초고 제목을 입력해 주세요.')
      return
    }
    if (!form.content.trim()) {
      setError('내용이나 개요를 입력해 주세요.')
      return
    }

    const today = new Date().toISOString().slice(0, 10)
    onSave({
      id: initialData?.id || `idea-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      status: form.status,
      author: form.author.trim() || '연구실 구성원',
      target: form.target.trim() || '연구실 공유용',
      updatedAt: today,
      content: form.content.trim(),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1217]/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE1DF] bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-[#F2E9E8] bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#8B1E2D]">
              {initialData ? '콘텐츠 아이디어·초고 수정' : '새 콘텐츠 아이디어·초고 작성'}
            </h2>
            <p className="text-xs text-[#6B7280]">
              세미나 주제, 학회 발표 초고, 전공 교육 콘텐츠 기획안을 자유롭게 정리하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#7A818E] transition hover:bg-[#F3F1EC] hover:text-[#1F242D] cursor-pointer"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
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
              placeholder="예: 2026 추계학술대회 발표 초고 - 스마트 텍스타일 동향"
              className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#8B1E2D] focus:bg-white focus:ring-2 focus:ring-[#8B1E2D]/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                콘텐츠 유형
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#8B1E2D] focus:bg-white"
              >
                {IDEA_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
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
                className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#8B1E2D] focus:bg-white"
              >
                {IDEA_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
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
                placeholder="예: 이소희 교수, 김민지"
                className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#8B1E2D] focus:bg-white"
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
                className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#8B1E2D] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#374151]">
                아이디어 메모 및 초고 내용 <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={onAiBadgeClick}
                className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#8B1E2D]/35 bg-[#FDF5F6] px-3 py-1 text-[11px] font-semibold text-[#8B1E2D] transition hover:bg-[#F9E6E9] cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                <span>AI 초고 생성 - 3단계 예정</span>
              </button>
            </div>
            <textarea
              rows={7}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="세미나 핵심 논점, 발표 목차, 수업 자료 구성안 등을 자유롭게 작성해 보세요."
              className="w-full resize-y rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-3 text-sm leading-relaxed text-[#1F242D] outline-none transition focus:border-[#8B1E2D] focus:bg-white focus:ring-2 focus:ring-[#8B1E2D]/10"
            />
            <p className="mt-1 text-right text-[11px] text-[#8A919E]">
              {form.content.length}자 작성됨
            </p>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#ECE9E2] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#DAD5CB] bg-white px-4 py-2.5 text-sm font-medium text-[#3B4250] transition hover:bg-[#F7F6F2] cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-[#8B1E2D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] disabled:opacity-60 cursor-pointer"
            >
              {isSaving
                ? '저장 중...'
                : initialData
                  ? '수정 내용 저장'
                  : '아이디어 저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
