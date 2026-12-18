import { useState, useEffect } from 'react'
import { X, Sparkles, KeyRound, ExternalLink, CheckCircle2 } from 'lucide-react'

export default function AiSettingsModal({
  isOpen,
  currentKey,
  onSave,
  onClose,
}) {
  const [apiKey, setApiKey] = useState('')

  useEffect(() => {
    if (isOpen) {
      setApiKey(currentKey || '')
    }
  }, [isOpen, currentKey])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(apiKey.trim())
    onClose()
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
              AI 연동 설정 (Google Gemini API)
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
          <div className="rounded-xl border border-[#F0DFE2] bg-[#FCF6F7] p-4 text-xs leading-relaxed text-[#524347]">
            <p className="font-semibold text-[#8B1E2D]">
              API 키가 없어도 바로 사용 가능합니다!
            </p>
            <p className="mt-1">
              • <strong>키 미입력 시</strong>: 내장된 스마트 분석 엔진이 Firestore 자료·미팅 기록과 PDF 원문을 즉시 분석합니다.
              <br />• <strong>무료 Gemini API 키 입력 시</strong>: Google Gemini AI가 관련 연구 심층 분석·후속 연구 도출 및 논문 PDF 키워드 추출을 더욱 정교하게 수행합니다.
            </p>
            <p className="mt-2 text-[11px] text-[#7A666B]">
              ※ 입력하신 키는 서버나 GitHub에 저장되지 않고, 오직 현재 사용 중인 브라우저에만 안전하게 보관됩니다.
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                <KeyRound className="h-3.5 w-3.5 text-[#8B1E2D]" />
                <span>Gemini API 키 (선택)</span>
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8B1E2D] hover:underline"
              >
                <span>Google AI Studio에서 무료 발급</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy... (비워두면 기본 스마트 분석 모드 사용)"
              className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm text-[#1F242D] outline-none transition focus:border-[#8B1E2D] focus:bg-white focus:ring-2 focus:ring-[#8B1E2D]/10"
            />
          </div>

          {currentKey && (
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                현재 브라우저에 Gemini API 키가 저장되어 있습니다.
              </span>
              <button
                type="button"
                onClick={() => setApiKey('')}
                className="font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                키 지우기
              </button>
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-[#F2E9E8] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#DFD2D4] bg-white px-4 py-2 text-sm font-medium text-[#463B3E] transition hover:bg-[#FAF7F6] cursor-pointer"
            >
              닫기
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#8B1E2D] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] cursor-pointer"
            >
              설정 저장
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
