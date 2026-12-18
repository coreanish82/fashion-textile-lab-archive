import { useMemo, useState, useRef } from 'react'
import {
  FileText,
  UploadCloud,
  Sparkles,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  User,
  Calendar,
  BookOpen,
  Tag,
  Database,
  Loader2,
  Plus,
  X,
  CheckCircle2,
  FileCheck2,
  Download,
  Paperclip,
  ArrowDownUp,
} from 'lucide-react'
import { extractTextFromPdf } from '../utils/pdfParser'
import { sortItemsByDate } from '../utils/sortByDate'
import {
  analyzePaperFromPdfText,
  formatGeminiErrorMessage,
  GEMINI_MODEL,
} from '../utils/aiService'
import {
  MAX_FIRESTORE_PDF_BYTES,
  downloadPdfFromFirestore,
  normalizePdfDownloadUrl,
  formatFileSize,
} from '../utils/pdfStorage'

const EMPTY_FORM = {
  title: '',
  authors: '',
  journal: '',
  year: new Date().getFullYear().toString(),
  abstract: '',
  keywordsInput: '',
  pdfFileName: '',
  pdfDownloadUrl: '',
  linkUrl: '',
}

export default function PublicationsSection({
  publications,
  loading,
  isAdmin,
  isSaving,
  isSeeding,
  geminiApiKey,
  onSavePublication,
  onDeleteRequest,
  onSeedPublications,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedKeyword, setSelectedKeyword] = useState('전체')
  const [sortOrder, setSortOrder] = useState('desc')

  // PDF Upload & Extraction state
  const fileInputRef = useRef(null)
  const attachPdfInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isParsingPdf, setIsParsingPdf] = useState(false)
  const [extractedPreview, setExtractedPreview] = useState(null)
  const [pendingPdfFile, setPendingPdfFile] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [showManualForm, setShowManualForm] = useState(false)

  const allKeywords = useMemo(() => {
    const set = new Set()
    publications.forEach((pub) =>
      (pub.keywords || []).forEach((kw) => set.add(kw)),
    )
    return ['전체', ...Array.from(set)]
  }, [publications])

  const filteredPublications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = publications.filter((pub) => {
      const kws = pub.keywords || []
      const matchesKw =
        selectedKeyword === '전체' || kws.includes(selectedKeyword)
      const matchesQuery =
        !q ||
        (pub.title || '').toLowerCase().includes(q) ||
        (pub.authors || '').toLowerCase().includes(q) ||
        (pub.journal || '').toLowerCase().includes(q) ||
        (pub.abstract || '').toLowerCase().includes(q) ||
        kws.some((k) => k.toLowerCase().includes(q))
      return matchesKw && matchesQuery
    })
    return sortItemsByDate(filtered, (p) => p.year, sortOrder)
  }, [publications, searchQuery, selectedKeyword, sortOrder])

  const handlePdfFile = async (file) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      onNotify('PDF 파일(.pdf)만 업로드하여 분석할 수 있습니다.', 'error')
      return
    }

    setIsParsingPdf(true)
    try {
      const { text, pageCount } = await extractTextFromPdf(file, 3)
      if (!text || text.trim().length < 20) {
        onNotify(
          '스캔 이미지형 PDF이거나 텍스트를 읽을 수 없습니다. 텍스트가 포함된 논문 PDF를 올려주세요.',
          'error',
        )
        return
      }

      const analyzed = await analyzePaperFromPdfText({
        rawText: text,
        fileName: file.name,
        apiKey: geminiApiKey,
      })

      setEditingId(null)
      setPendingPdfFile(file)
      setExtractedPreview({
        fileName: file.name,
        fileSize: file.size,
        pageCount,
        mode: analyzed.mode,
      })
      setForm({
        title: analyzed.title || '',
        authors: analyzed.authors || '',
        journal: analyzed.journal || '',
        year: analyzed.year || new Date().getFullYear().toString(),
        abstract: analyzed.abstract || '',
        keywordsInput: (analyzed.keywords || []).join(', '),
        pdfFileName: file.name,
        pdfDownloadUrl: '',
        linkUrl: '',
      })
      setShowManualForm(true)
      onNotify(
        analyzed.mode === GEMINI_MODEL
          ? `Gemini (${GEMINI_MODEL})가 PDF에서 제목·저자·초록·키워드를 도출했습니다!`
          : 'PDF에서 제목·저자·초록·키워드를 자동 도출했습니다. 내용을 확인해 보세요!',
      )
    } catch (err) {
      console.error('PDF extraction error:', err)
      onNotify(
        err.status || err.friendlyMessage
          ? formatGeminiErrorMessage(err)
          : 'PDF 분석 중 오류가 발생했습니다. 다른 PDF 파일로 시도해 주세요.',
        'error',
      )
    } finally {
      setIsParsingPdf(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer?.files?.[0]
    if (file) handlePdfFile(file)
  }

  const parsedKeywords = form.keywordsInput
    .split(',')
    .map((k) => k.replace(/^#/, '').trim())
    .filter(Boolean)

  const handleSaveForm = async (e) => {
    e.preventDefault()
    if (!isAdmin) {
      onNotify('출판 논문 저장은 관리자 Google 로그인 후 가능합니다.', 'info')
      return
    }
    if (!form.title.trim()) {
      onNotify('논문 제목을 입력해 주세요.', 'error')
      return
    }

    let safeUrl = form.linkUrl.trim()
    if (safeUrl && !/^https?:\/\//i.test(safeUrl)) {
      safeUrl = `https://${safeUrl}`
    }

    let safePdfUrl = form.pdfDownloadUrl.trim()
    if (safePdfUrl && !/^https?:\/\//i.test(safePdfUrl)) {
      safePdfUrl = `https://${safePdfUrl}`
    }

    const fileToStore =
      pendingPdfFile && pendingPdfFile.size <= MAX_FIRESTORE_PDF_BYTES
        ? pendingPdfFile
        : null

    const ok = await onSavePublication(
      {
        title: form.title.trim(),
        authors: form.authors.trim() || '저자 미기재',
        journal: form.journal.trim() || '학술지 정보 미기재',
        year: form.year.trim() || new Date().getFullYear().toString(),
        abstract: form.abstract.trim(),
        keywords:
          parsedKeywords.length > 0
            ? Array.from(new Set(parsedKeywords))
            : ['출판논문'],
        pdfFileName: form.pdfFileName.trim(),
        pdfDownloadUrl: safePdfUrl,
        linkUrl: safeUrl,
      },
      editingId,
      fileToStore,
    )

    if (ok) {
      setShowManualForm(false)
      setExtractedPreview(null)
      setPendingPdfFile(null)
      setEditingId(null)
      setForm(EMPTY_FORM)
    }
  }

  const handleDownloadStoredPdf = async (pub) => {
    setDownloadingId(pub.id)
    try {
      await downloadPdfFromFirestore(pub.id, pub.pdfFileName || `${pub.title}.pdf`)
      onNotify(`「${pub.pdfFileName || '논문.pdf'}」 다운로드를 시작했습니다.`)
    } catch (err) {
      console.error('PDF download error:', err)
      onNotify(
        err.message || 'PDF 다운로드 중 오류가 발생했습니다.',
        'error',
      )
    } finally {
      setDownloadingId(null)
    }
  }

  const handleAttachPdfOnly = (file) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      onNotify('PDF 파일(.pdf)만 첨부할 수 있습니다.', 'error')
      return
    }
    setPendingPdfFile(file)
    setForm((prev) => ({ ...prev, pdfFileName: file.name }))
    if (attachPdfInputRef.current) attachPdfInputRef.current.value = ''
  }

  const openEditPublication = (pub) => {
    setEditingId(pub.id)
    setExtractedPreview(null)
    setPendingPdfFile(null)
    setForm({
      title: pub.title || '',
      authors: pub.authors || '',
      journal: pub.journal || '',
      year: pub.year || '',
      abstract: pub.abstract || '',
      keywordsInput: (pub.keywords || []).join(', '),
      pdfFileName: pub.pdfFileName || '',
      pdfDownloadUrl: pub.pdfDownloadUrl || '',
      linkUrl: pub.linkUrl || '',
    })
    setShowManualForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="space-y-6">
      {/* Intro Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.04)] sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3 py-1 text-xs font-semibold text-[#8B1E2D]">
            <FileText className="h-3.5 w-3.5" />
            Published Papers &amp; PDF Keyword Extractor
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            출판 논문 아카이브 &amp; PDF 자동 키워드 도출
          </h2>
          <p className="mt-1 text-sm text-[#5F5558]">
            논문 PDF를 업로드하면 브라우저에서 즉시 제목·저자·초록·핵심 키워드를 추출하여 아카이브에 등록할 수 있습니다.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null)
              setExtractedPreview(null)
              setForm(EMPTY_FORM)
              setShowManualForm((prev) => !prev)
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#8B1E2D]/30 bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] transition hover:bg-[#8B1E2D] hover:text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{showManualForm ? '입력 폼 접기' : '직접 논문 등록'}</span>
          </button>
        )}
      </div>

      {/* PDF Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-6 transition ${
          isDragging
            ? 'border-[#8B1E2D] bg-[#FDF0F2]'
            : 'border-[#DFC2C7] bg-gradient-to-br from-[#FFF9FA] to-white hover:border-[#8B1E2D]/60'
        }`}
      >
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8B1E2D]/10 text-[#8B1E2D]">
            {isParsingPdf ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <UploadCloud className="h-6 w-6" />
            )}
          </div>
          <h3 className="mt-3 text-base font-bold text-[#2A181C]">
            {isParsingPdf
              ? 'PDF 본문을 읽고 제목·저자·초록·키워드를 도출하는 중...'
              : '논문 PDF 파일을 이곳에 끌어다 놓거나 선택해 주세요'}
          </h3>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#6E5C60]">
            PDF를 올리면 <strong>제목·저자·초록·키워드</strong>가 자동 도출되며,{' '}
            <strong>5MB 이하 PDF 파일은 무료 DB에 함께 저장되어 방문자가 바로 다운로드</strong>할 수 있습니다.
            (5MB 초과 시 Google Drive 공유 링크를 연결해 다운로드 지원)
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => handlePdfFile(e.target.files?.[0])}
            className="hidden"
          />

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={isParsingPdf}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B1E2D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>PDF 선택하여 자동 분석</span>
            </button>
            {!isAdmin && (
              <span className="text-xs text-[#7D666B]">
                (체험 분석은 누구나 가능 · DB 저장은 관리자 로그인 필요)
              </span>
            )}
          </div>
        </div>

        {/* Extracted Result Preview & Editor Card */}
        {showManualForm && (
          <form
            onSubmit={handleSaveForm}
            className="mt-6 space-y-4 rounded-2xl border border-[#EBCBD1] bg-white p-5 text-left shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4E8EA] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#8B1E2D]" />
                <h4 className="text-sm font-bold text-[#8B1E2D]">
                  {editingId
                    ? '출판 논문 정보 수정'
                    : extractedPreview
                      ? `PDF 분석 완료: ${extractedPreview.fileName} (${extractedPreview.pageCount}페이지)`
                      : '출판 논문 직접 입력'}
                </h4>
                {extractedPreview && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B1E2D]">
                    <CheckCircle2 className="h-3 w-3" />
                    {extractedPreview.mode === GEMINI_MODEL
                      ? `Gemini (${GEMINI_MODEL}) 추출`
                      : '자동 텍스트 파싱 추출'}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowManualForm(false)
                  setExtractedPreview(null)
                  setEditingId(null)
                }}
                className="rounded-lg p-1 text-[#7A818E] hover:bg-[#F5EEEF] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#374151]">
                논문 제목 (Title) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="논문 제목이 자동으로 채워집니다"
                className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  저자 (Authors)
                </label>
                <input
                  type="text"
                  value={form.authors}
                  onChange={(e) => setForm({ ...form, authors: e.target.value })}
                  placeholder="예: 이소희, 김민지"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  학술지 / 학회명 (Journal)
                </label>
                <input
                  type="text"
                  value={form.journal}
                  onChange={(e) => setForm({ ...form, journal: e.target.value })}
                  placeholder="예: Textile Research Journal (SCI)"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  발행연도 / 연월 (Year)
                </label>
                <input
                  type="text"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  placeholder="예: 2026.05 또는 2026"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#374151]">
                초록 (Abstract)
              </label>
              <textarea
                rows={4}
                value={form.abstract}
                onChange={(e) => setForm({ ...form, abstract: e.target.value })}
                placeholder="PDF에서 추출된 초록이 표시됩니다. 필요 시 다듬어 주세요."
                className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-sm leading-relaxed outline-none focus:border-[#8B1E2D] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  도출된 핵심 키워드 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  value={form.keywordsInput}
                  onChange={(e) =>
                    setForm({ ...form, keywordsInput: e.target.value })
                  }
                  placeholder="Natural Dyeing, Chitosan, Antibacterial"
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
                {parsedKeywords.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {parsedKeywords.map((kw, i) => (
                      <span
                        key={`${kw}-${i}`}
                        className="rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-xs font-semibold text-[#8B1E2D]"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#374151]">
                  논문 원문 링크 (DOI 또는 학술지 URL)
                </label>
                <input
                  type="url"
                  value={form.linkUrl}
                  onChange={(e) =>
                    setForm({ ...form, linkUrl: e.target.value })
                  }
                  placeholder="https://doi.org/..."
                  className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
                />
              </div>
            </div>

            {/* Downloadable PDF attachment & external PDF URL box */}
            <div className="rounded-xl border border-[#F0DFE2] bg-[#FCF7F8] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#8B1E2D]">
                  <Download className="h-3.5 w-3.5" />
                  <span>PDF 다운로드 파일 설정 (방문자 다운로드용)</span>
                </div>
                <input
                  ref={attachPdfInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => handleAttachPdfOnly(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => attachPdfInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E2C2C8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#8B1E2D] hover:bg-[#FDF2F4] cursor-pointer"
                >
                  <Paperclip className="h-3 w-3" />
                  <span>{pendingPdfFile ? '다른 PDF 선택' : 'PDF 파일 첨부 (최대 5MB)'}</span>
                </button>
              </div>

              {pendingPdfFile && pendingPdfFile.size <= MAX_FIRESTORE_PDF_BYTES && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    첨부됨: <strong>{pendingPdfFile.name}</strong> (
                    {formatFileSize(pendingPdfFile.size)}) — 저장 시 바로 PDF 다운로드 가능!
                  </span>
                  <button
                    type="button"
                    onClick={() => setPendingPdfFile(null)}
                    className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    첨부 취소
                  </button>
                </div>
              )}

              {pendingPdfFile && pendingPdfFile.size > MAX_FIRESTORE_PDF_BYTES && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  <strong>{pendingPdfFile.name}</strong> ({formatFileSize(pendingPdfFile.size)})는 5MB를 초과하여 DB에 직접 저장할 수 없습니다. 아래 입력칸에 <strong>Google Drive PDF 공유 링크</strong>를 붙여넣으면 다운로드 버튼이 자동 연결됩니다!
                </div>
              )}

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#5E4E52]">
                  또는 외부 PDF 다운로드 링크 (Google Drive 파일 공유 링크 자동 변환 지원)
                </label>
                <input
                  type="url"
                  value={form.pdfDownloadUrl}
                  onChange={(e) =>
                    setForm({ ...form, pdfDownloadUrl: e.target.value })
                  }
                  placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                  className="w-full rounded-lg border border-[#E2D4D6] bg-white px-3 py-2 text-xs outline-none focus:border-[#8B1E2D]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F2E9E8] pt-3.5">
              <span className="text-xs text-[#7A666B]">
                {isAdmin
                  ? '저장 시 Firestore 데이터베이스에 영구 등록됩니다.'
                  : '관리자 Google 로그인을 하시면 이 분석 결과를 DB에 저장할 수 있습니다.'}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowManualForm(false)
                    setExtractedPreview(null)
                    setEditingId(null)
                  }}
                  className="rounded-xl border border-[#DFD2D4] bg-white px-4 py-2 text-xs font-medium text-[#463B3E] hover:bg-[#FAF7F6] cursor-pointer"
                >
                  닫기
                </button>
                {isAdmin && (
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-xl bg-[#8B1E2D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6E1622] disabled:opacity-60 cursor-pointer"
                  >
                    {isSaving
                      ? '저장 중...'
                      : editingId
                        ? '수정 저장'
                        : '출판 논문 DB에 저장'}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Search, Sort & Keyword Filter */}
      <div className="space-y-3.5 rounded-2xl border border-[#EAE1DF] bg-white p-5 shadow-[0_1px_3px_rgba(139,30,45,0.03)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7B7E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="논문 제목, 저자, 학술지, 초록, 키워드로 검색..."
              className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] py-2.5 pl-10 pr-10 text-sm outline-none focus:border-[#8B1E2D] focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8C7B7E] hover:bg-[#F3E8EA] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
            }
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] px-3.5 py-2.5 text-xs font-semibold text-[#5A4348] transition hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D] cursor-pointer"
            title="발행연도/연월 기준 정렬 전환"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#8B1E2D]" />
            <span>
              {sortOrder === 'desc' ? '출판 최신순' : '출판 오래된순'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-[#6C5E61]">
            <Tag className="h-3.5 w-3.5" />
            키워드
          </span>
          {allKeywords.map((kw) => {
            const isActive = selectedKeyword === kw
            return (
              <button
                key={kw}
                type="button"
                onClick={() =>
                  setSelectedKeyword((prev) =>
                    prev === kw && kw !== '전체' ? '전체' : kw,
                  )
                }
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-[#8B1E2D] text-white'
                    : 'border border-[#EAE0E1] bg-[#FCF9F9] text-[#4E4245] hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
                }`}
              >
                {kw === '전체' ? '전체 보기' : `#${kw}`}
              </button>
            )
          })}
        </div>
      </div>

      {/* Publications List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-[#EAE1DF] bg-white p-6"
            >
              <div className="h-5 w-40 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-6 w-3/4 rounded bg-[#F3E8EA]" />
              <div className="mt-3 h-20 rounded bg-[#FAF3F4]" />
            </div>
          ))}
        </div>
      ) : publications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8C5C8] bg-white/90 px-6 py-16 text-center">
          <FileText className="mx-auto h-9 w-9 text-[#A38A8F]" />
          <p className="mt-3 text-base font-semibold text-[#2C2426]">
            등록된 출판 논문이 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B5F62]">
            {isAdmin
              ? '위 영역에 논문 PDF를 올려 자동 등록하거나, 샘플 출판 논문 3편을 채워 넣을 수 있습니다.'
              : '관리자가 출판 논문을 등록하면 이곳에 공개됩니다.'}
          </p>
          {isAdmin && (
            <button
              type="button"
              disabled={isSeeding}
              onClick={onSeedPublications}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] hover:bg-[#F9E4E7] disabled:opacity-60 cursor-pointer"
            >
              {isSeeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              <span>출판 논문 샘플 3편 채우기</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPublications.map((pub) => (
            <article
              key={pub.id}
              className="rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.03)] transition hover:border-[#D7B9BE] hover:shadow-[0_10px_24px_rgba(139,30,45,0.07)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FDF2F4] px-2.5 py-1 text-xs font-semibold text-[#8B1E2D]">
                    <BookOpen className="h-3.5 w-3.5" />
                    {pub.journal}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F1F2] px-2.5 py-0.5 text-xs font-semibold text-[#5A4348]">
                    <Calendar className="h-3 w-3" />
                    {pub.year}
                  </span>
                  {pub.pdfFileName && (
                    <span className="rounded-full border border-[#EAE0E1] bg-white px-2.5 py-0.5 text-[11px] text-[#7D666B]">
                      PDF: {pub.pdfFileName}
                    </span>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditPublication(pub)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#5A4E51] hover:bg-[#FDF5F6] hover:text-[#8B1E2D] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>수정</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRequest(pub)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#6B7280] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>삭제</span>
                    </button>
                  </div>
                )}
              </div>

              <h3 className="mt-3 text-lg font-bold leading-snug text-[#1F242D]">
                {pub.title}
              </h3>

              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#5F5558]">
                <User className="h-3.5 w-3.5 text-[#8B1E2D]" />
                {pub.authors}
              </p>

              {pub.abstract && (
                <div className="mt-3.5 rounded-xl border border-[#F2E9E8] bg-[#FCF9F9] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8B1E2D]">
                    Abstract / 초록
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#454D5B]">
                    {pub.abstract}
                  </p>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {(pub.keywords || []).map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => setSelectedKeyword(kw)}
                      className="rounded-full bg-[#FDF2F4] px-2.5 py-1 text-xs font-medium text-[#8B1E2D] hover:bg-[#8B1E2D] hover:text-white transition cursor-pointer"
                    >
                      #{kw}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {pub.pdfStored ? (
                    <button
                      type="button"
                      disabled={downloadingId === pub.id}
                      onClick={() => handleDownloadStoredPdf(pub)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E2D] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#6E1622] disabled:opacity-60 cursor-pointer"
                    >
                      {downloadingId === pub.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {downloadingId === pub.id ? '다운로드 중...' : 'PDF 다운로드'}
                      </span>
                      {pub.pdfFileSize ? (
                        <span className="text-[10px] font-normal text-rose-100">
                          ({formatFileSize(pub.pdfFileSize)})
                        </span>
                      ) : null}
                    </button>
                  ) : pub.pdfDownloadUrl ? (
                    <a
                      href={normalizePdfDownloadUrl(pub.pdfDownloadUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={pub.pdfFileName || undefined}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E2D] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#6E1622]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF 다운로드</span>
                    </a>
                  ) : null}

                  {pub.linkUrl && (
                    <a
                      href={pub.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D] underline-offset-4 hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>DOI / 원문 보기</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
