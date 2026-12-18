import { useState, useEffect } from 'react'
import { X, Link2, Tag } from 'lucide-react'
import { RESEARCH_CATEGORIES } from '../data/sampleData'

const EMPTY_FORM = {
  title: '',
  summary: '',
  researchers: '',
  year: new Date().getFullYear().toString(),
  category: RESEARCH_CATEGORIES[0],
  tagsInput: '',
  linkUrl: '',
  linkLabel: 'Google Drive 논문·자료 열기',
}

export default function ResearchModal({
  isOpen,
  initialData,
  isSaving = false,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setForm({
          title: initialData.title || '',
          summary: initialData.summary || '',
          researchers: initialData.researchers || '',
          year: initialData.year || new Date().getFullYear().toString(),
          category: initialData.category || RESEARCH_CATEGORIES[0],
          tagsInput: (initialData.tags || []).join(', '),
          linkUrl: initialData.linkUrl || '',
          linkLabel: initialData.linkLabel || 'Google Drive 논문·자료 열기',
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setError('')
    }
  }, [isOpen, initialData])

  if (!isOpen) return null

  const parsedTags = form.tagsInput
    .split(',')
    .map((t) => t.replace(/^#/, '').trim())
    .filter(Boolean)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('연구 제목을 입력해 주세요.')
      return
    }
    if (!form.summary.trim()) {
      setError('연구 요약을 입력해 주세요.')
      return
    }

    let safeUrl = form.linkUrl.trim()
    if (safeUrl && !/^https?:\/\//i.test(safeUrl)) {
      safeUrl = `https://${safeUrl}`
    }

    onSave({
      id: initialData?.id || `res-${Date.now()}`,
      title: form.title.trim(),
      summary: form.summary.trim(),
      researchers: form.researchers.trim() || '의류학과 연구실',
      year: form.year.trim() || new Date().getFullYear().toString(),
      category: form.category,
      tags: parsedTags.length > 0 ? Array.from(new Set(parsedTags)) : ['의류연구'],
      linkUrl: safeUrl,
      linkLabel: form.linkLabel.trim() || '외부 논문·파일 보기',
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2A4A]/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E1D8] bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-[#ECE9E2] bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#1B2A4A]">
              {initialData ? '연구 자료 수정' : '새 연구 자료 등록'}
            </h2>
            <p className="text-xs text-[#6B7280]">
              논문, 실험 보고서, 트렌드 리포트 및 외부 자료 링크를 기록합니다.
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
              연구 제목 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="예: 천연 염료 기반 친환경 항균 직물 물성 연구"
              className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#1B2A4A] focus:bg-white focus:ring-2 focus:ring-[#1B2A4A]/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                분류
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#1B2A4A] focus:bg-white"
              >
                {RESEARCH_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                연도
              </label>
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                placeholder="2026"
                className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#1B2A4A] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
                연구자
              </label>
              <input
                type="text"
                value={form.researchers}
                onChange={(e) => setForm({ ...form, researchers: e.target.value })}
                placeholder="예: 이소희 교수, 홍길동"
                className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#1B2A4A] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#374151]">
              연구 요약 <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="연구 배경, 실험 방법, 주요 결과를 2~4문장으로 정리해 주세요."
              className="w-full resize-y rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-2.5 text-sm leading-relaxed text-[#1F242D] outline-none transition focus:border-[#1B2A4A] focus:bg-white focus:ring-2 focus:ring-[#1B2A4A]/10"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
              <Tag className="h-3.5 w-3.5 text-[#5A6270]" />
              <span>태그 (쉼표로 구분)</span>
            </label>
            <input
              type="text"
              value={form.tagsInput}
              onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
              placeholder="예: 천연염색, 기능성섬유, 지속가능패션"
              className="w-full rounded-xl border border-[#DAD5CB] bg-[#FDFCFA] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#1B2A4A] focus:bg-white"
            />
            {parsedTags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedTags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="rounded-full bg-[#EFECE6] px-2.5 py-0.5 text-xs font-medium text-[#2C3649]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#ECE9E2] bg-[#FAF9F6] p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#1B2A4A]">
              <Link2 className="h-3.5 w-3.5" />
              <span>외부 논문 / 파일 링크 (Google Drive, 학술지 DOI 등)</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="url"
                value={form.linkUrl}
                onChange={(e) => setForm({ ...form, linkUrl: e.target.value })}
                placeholder="https://drive.google.com/..."
                className="w-full rounded-lg border border-[#DAD5CB] bg-white px-3 py-2 text-sm text-[#1F242D] outline-none transition focus:border-[#1B2A4A]"
              />
              <input
                type="text"
                value={form.linkLabel}
                onChange={(e) => setForm({ ...form, linkLabel: e.target.value })}
                placeholder="링크 표시 이름 (예: Google Drive 원문 PDF)"
                className="w-full rounded-lg border border-[#DAD5CB] bg-white px-3 py-2 text-sm text-[#1F242D] outline-none transition focus:border-[#1B2A4A]"
              />
            </div>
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
              className="rounded-xl bg-[#1B2A4A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#13203A] disabled:opacity-60 cursor-pointer"
            >
              {isSaving
                ? '저장 중...'
                : initialData
                  ? '수정 내용 저장'
                  : '연구 자료 등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
