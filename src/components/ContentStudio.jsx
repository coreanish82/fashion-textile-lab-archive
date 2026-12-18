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
} from 'lucide-react'
import { IDEA_CATEGORIES } from '../data/sampleData'

const STATUS_STYLES = {
  아이디어: 'bg-[#F4F1EA] text-[#6B5B3E] border-[#E5DEC9]',
  '초고 작성 중': 'bg-[#EEF2F9] text-[#1B3A6B] border-[#D3DFF2]',
  '검토 완료': 'bg-[#ECF5F0] text-[#1F5E43] border-[#CBE5D7]',
}

export default function ContentStudio({
  ideas,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onAiBadgeClick,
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
        idea.title.toLowerCase().includes(q) ||
        idea.content.toLowerCase().includes(q) ||
        idea.author.toLowerCase().includes(q) ||
        idea.target.toLowerCase().includes(q)
      return matchesCat && matchesQuery
    })
  }, [ideas, selectedCategory, searchQuery])

  return (
    <section className="space-y-6">
      {/* Studio Intro Banner with Stage 3 AI Placeholder Badge */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-[0_1px_3px_rgba(27,42,74,0.04)] lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2EFE9] px-3 py-1 text-xs font-semibold text-[#1B2A4A]">
            <Lightbulb className="h-3.5 w-3.5" />
            Lab Seminar &amp; Content Drafts
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            콘텐츠 아이디어 &amp; 초고 스튜디오
          </h2>
          <p className="mt-1 text-sm text-[#5A6270]">
            연구실 세미나 주제, 학회 발표 초고, 의류학 교육 콘텐츠 아이디어를 자유롭게 기록하고 다듬는 공간입니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Planned Stage 3 AI Button Position */}
          <button
            type="button"
            onClick={onAiBadgeClick}
            className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#1B2A4A]/35 bg-[#F4F6FA] px-4 py-3 text-xs font-semibold text-[#1B2A4A] transition hover:border-[#1B2A4A]/60 hover:bg-[#EAEFF7] cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#2C477A]" />
            <span>AI 초고 생성 - 3단계 예정</span>
          </button>

          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B2A4A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#13203A] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>새 아이디어 작성</span>
          </button>
        </div>
      </div>

      {/* Category Filter & Search Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E5E1D8] bg-white p-5 shadow-[0_1px_3px_rgba(27,42,74,0.03)] md:flex-row md:items-center md:justify-between">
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
                    ? 'bg-[#1B2A4A] text-white'
                    : 'border border-[#E3DFD6] bg-[#FAF9F6] text-[#454D5B] hover:border-[#1B2A4A]/40 hover:bg-[#F0EDE6] hover:text-[#1B2A4A]'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B8290]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="제목, 내용, 작성자 검색..."
            className="w-full rounded-xl border border-[#DAD5CB] bg-[#FAF9F6] py-2 pl-9 pr-9 text-sm text-[#1F242D] placeholder:text-[#8A919E] outline-none transition focus:border-[#1B2A4A] focus:bg-white"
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

      {/* Ideas List */}
      {filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5D0C5] bg-white/80 px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#2C3038]">
            등록된 아이디어나 초고가 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            상단의 ‘새 아이디어 작성’ 버튼을 눌러 첫 주제를 기록해 보세요.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIdeas.map((idea) => (
            <article
              key={idea.id}
              className="rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-[0_1px_3px_rgba(27,42,74,0.03)] transition hover:border-[#C9C3B7] hover:shadow-[0_8px_22px_rgba(27,42,74,0.06)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#2C3038] px-2.5 py-1 text-xs font-semibold text-white">
                    {idea.category}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_STYLES[idea.status] ||
                      'bg-[#F3F1EC] text-[#3B4250] border-[#E3DFD6]'
                    }`}
                  >
                    {idea.status}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEditClick(idea)}
                    className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#525A68] transition hover:border-[#E2DDD4] hover:bg-[#FAF9F6] hover:text-[#1B2A4A] cursor-pointer"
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

              <div className="mt-4 whitespace-pre-line rounded-xl border border-[#EFECE6] bg-[#FAF9F6] p-4 text-sm leading-relaxed text-[#3B4250]">
                {idea.content}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
