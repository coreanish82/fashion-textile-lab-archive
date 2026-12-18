import { useState, useEffect } from 'react'
import {
  X,
  Sparkles,
  KeyRound,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Trash2,
} from 'lucide-react'
import { GEMINI_MODEL } from '../utils/aiService'

export default function AiSettingsModal({
  isOpen,
  currentKey,
  onSave,
  onDelete,
  onClose,
}) {
  const [apiKey, setApiKey] = useState('')

  useEffect(() => {
    if (isOpen) {
      setApiKey(currentKey || '')
    }
  }, [isOpen, currentKey])

  if (!isOpen) return null

  const hasKey = Boolean(currentKey)

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(apiKey.trim())
    onClose()
  }

  const handleDeleteClick = () => {
    setApiKey('')
    onDelete()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1217]/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#EAE1DF] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#F2E9E8] px-6 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#8B1E2D]" />
            <h2 className="text-base font-bold text-[#8B1E2D]">
              AI 설정 (Gemini API 키)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#7A818E] transition hover:bg-[#F5EEEF] hover:text-[#1F242D] cursor-pointer"
            aria-label="닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {/* Status Badge */}
          <div
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${
              hasKey
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {hasKey ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>현재 상태: API 키 연결됨</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <span>현재 상태: API 키 미등록</span>
                </>
              )}
            </div>
            <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-[#524347]">
              모델: {GEMINI_MODEL}
            </span>
          </div>

          <div className="rounded-xl border border-[#F0DFE2] bg-[#FCF6F7] p-4 text-xs leading-relaxed text-[#524347]">
            <p className="font-semibold text-[#8B1E2D]">보안 안내 (안전 저장)</p>
            <p className="mt-1">
              • 입력하신 API 키는 소스코드나 GitHub에 절대 저장되지 않으며, 오직{' '}
              <strong>현재 사용 중인 브라우저(`localStorage`)</strong>에만 안전하게 보관됩니다.
              <br />• 화면 공유 중 키가 노출되지 않도록 비밀번호처럼 가려져 표시됩니다.
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                <KeyRound className="h-3.5 w-3.5 text-[#8B1E2D]" />
                <span>Google Gemini API 키</span>
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8B1E2D] hover:underline"
              >
                <span>Google AI Studio에서 발급받기</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="password"
              autoComplete="off"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy... 형태의 Gemini API 키를 붙여넣으세요"
              className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#8B1E2D] focus:bg-white focus:ring-2 focus:ring-[#8B1E2D]/10"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#F2E9E8] pt-4">
            {hasKey ? (
              <button
                type="button"
                onClick={handleDeleteClick}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>키 삭제</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#DFD2D4] bg-white px-4 py-2 text-sm font-medium text-[#463B3E] transition hover:bg-[#FAF7F6] cursor-pointer"
              >
                취소
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#8B1E2D] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] cursor-pointer"
              >
                저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
