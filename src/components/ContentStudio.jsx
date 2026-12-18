import { useMemo, useState } from 'react'
import {
  Plus,
  Sparkles,
  Search,
  Pencil,
  Trash2,
  User,
  Clock,
  Target,
  Lightbulb,
  X,
  Database,
  Loader2,
} from 'lucide-react'
import { IDEA_CATEGORIES } from '../data/sampleData'

const STATUS_STYLES = {
  아이디어: 'bg-[#FBF5EC] text-[#7A542E] border-[#ECDAC2]',
  '초고 작성 중': 'bg-[#FDF2F4] text-[#8B1E2D] border-[#F0CCD2]',
  '검토 완료': 'bg-[#ECF5F0] text-[#1F5E43] border-[#CBE5D7]',
}

export default function ContentStudio({
  ideas,
  loading,
  isAdmin,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onAiBadgeClick,
  onSeedSampleIdeas,
  isSeeding,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [searchQuery, setSearchQuery] = useState('')

  const categories = ['전체', ...IDEA_CATEGORIES]

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return ideas.filter((idea) => {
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
  }, [ideas, selectedCategory, searchQuery])

  return (
    <section className="space-y-6">
      {/* Studio Intro Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.04)] lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3 py-1 text-xs font-semibold text-[#8B1E2D]">
            <Lightbulb className="h-3.5 w-3.5" />
            Lab Seminar &amp; Content Drafts
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            콘텐츠 아이디어 &amp; 초고 스튜디오
          </h2>
          <p className="mt-1 text-sm text-[#5F5558]">
            연구실 세미나 주제, 학회 발표 초고, 의류학 교육 콘텐츠 아이디어를 자유롭게 기록하고 공유하는 공간입니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Stage 3 Planned AI Badge */}
          <button
            type="button"
            onClick={onAiBadgeClick}
            className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#8B1E2D]/35 bg-[#FDF5F6] px-4 py-3 text-xs font-semibold text-[#8B1E2D] transition hover:border-[#8B1E2D]/60 hover:bg-[#F9E6E9] cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#A82538]" />
            <span>AI 초고 생성 - 3단계 예정</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B1E2D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>새 아이디어 작성</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-5 shadow-[0_1px_3px_rgba(139,30,45,0.03)] md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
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

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7B7E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="제목, 내용, 작성자 검색..."
            className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] py-2 pl-9 pr-9 text-sm text-[#1F242D] placeholder:text-[#968689] outline-none transition focus:border-[#8B1E2D] focus:bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#7B8290] hover:bg-[#ECE9E2] hover:text-[#1F242D] cursor-pointer"
              aria-label="검색어 지우기"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Loading / Empty / Ideas List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-[#E5E1D8] bg-white p-6"
            >
              <div className="flex gap-2">
                <div className="h-5 w-24 rounded bg-[#EFECE6]" />
                <div className="h-5 w-16 rounded-full bg-[#F5F3EE]" />
              </div>
              <div className="mt-4 h-6 w-2/3 rounded bg-[#EFECE6]" />
              <div className="mt-4 h-24 w-full rounded-xl bg-[#F5F3EE]" />
            </div>
          ))}
        </div>
      ) : ideas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5D0C5] bg-white/90 px-6 py-16 text-center">
          <Database className="mx-auto h-9 w-9 text-[#8A919E]" />
          <p className="mt-3 text-base font-semibold text-[#2C3038]">
            아직 등록된 아이디어나 초고가 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            {isAdmin
              ? '새 아이디어를 작성하거나, 연구실 샘플 아이디어 4건을 한 번에 불러올 수 있습니다.'
              : '관리자가 콘텐츠 아이디어를 등록하면 이곳에서 열람할 수 있습니다.'}
          </p>
          {isAdmin && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onAddClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B1E2D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6E1622] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>첫 아이디어 작성</span>
              </button>
              <button
                type="button"
                disabled={isSeeding}
                onClick={onSeedSampleIdeas}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] transition hover:bg-[#F9E4E7] disabled:opacity-60 cursor-pointer"
              >
                {isSeeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                <span>샘플 아이디어 4건 채우기</span>
              </button>
            </div>
          )}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5D0C5] bg-white/80 px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#2C3038]">
            조건에 맞는 아이디어나 초고가 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            카테고리나 검색어를 변경해 보세요.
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
                    {idea.status}
                  </span>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditClick(idea)}
                      className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#5A4E51] transition hover:border-[#E8D5D8] hover:bg-[#FDF5F6] hover:text-[#8B1E2D] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>수정</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClick(idea)}
                      className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#6B7280] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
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
                  {idea.author}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Target className="h-3.5 w-3.5" />
                  {idea.target}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  최근 수정 {idea.updatedAt}
                </span>
              </div>

              <div className="mt-4 whitespace-pre-line rounded-xl border border-[#F2E9E8] bg-[#FCF9F9] p-4 text-sm leading-relaxed text-[#3D3538]">
                {idea.content}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
