import { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  Tag,
  User,
  Calendar,
  BookMarked,
  Database,
  Loader2,
} from 'lucide-react'

export default function ResearchArchive({
  items,
  loading,
  isAdmin,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onSeedSampleData,
  isSeeding,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('전체')

  const allTags = useMemo(() => {
    const tagSet = new Set()
    items.forEach((item) => {
      ;(item.tags || []).forEach((tag) => tagSet.add(tag))
    })
    return ['전체', ...Array.from(tagSet)]
  }, [items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const tags = item.tags || []
      const matchesTag = selectedTag === '전체' || tags.includes(selectedTag)
      const matchesQuery =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.researchers || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        tags.some((t) => t.toLowerCase().includes(q))
      return matchesTag && matchesQuery
    })
  }, [items, searchQuery, selectedTag])

  const handleTagToggle = (tag) => {
    setSelectedTag((prev) => (prev === tag && tag !== '전체' ? '전체' : tag))
  }

  return (
    <section className="space-y-6">
      {/* Editorial Intro & Action Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.04)] sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F4] px-3 py-1 text-xs font-semibold text-[#8B1E2D]">
            <BookMarked className="h-3.5 w-3.5" />
            Lab Research Repository
          </span>
          <h2 className="mt-2.5 text-xl font-bold tracking-tight text-[#1F242D] sm:text-2xl">
            의류학과 연구 아카이브
          </h2>
          <p className="mt-1 text-sm text-[#5F5558]">
            교수님·대학원생·학부연구생이 함께 축적하는 섬유 소재, 천연염색, 스마트 의류 및 패션 트렌드 연구 기록입니다.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#8B1E2D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6E1622] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>새 연구 등록</span>
          </button>
        )}
      </div>

      {/* Search & Tag Filter Bar */}
      <div className="space-y-4 rounded-2xl border border-[#EAE1DF] bg-white p-5 shadow-[0_1px_3px_rgba(139,30,45,0.03)]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7B7E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="연구 제목, 요약, 연구자, 키워드(#태그)로 검색해 보세요..."
            className="w-full rounded-xl border border-[#E2D4D6] bg-[#FCF9F9] py-2.5 pl-10 pr-10 text-sm text-[#1F242D] placeholder:text-[#968689] outline-none transition focus:border-[#8B1E2D] focus:bg-white focus:ring-2 focus:ring-[#8B1E2D]/10"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8C7B7E] hover:bg-[#F3E8EA] hover:text-[#1F242D] cursor-pointer"
              aria-label="검색어 지우기"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-[#6C5E61]">
            <Tag className="h-3.5 w-3.5" />
            주제 태그
          </span>
          {allTags.map((tag) => {
            const isActive = selectedTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagToggle(tag)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-[#8B1E2D] text-white shadow-xs'
                    : 'border border-[#EAE0E1] bg-[#FCF9F9] text-[#4E4245] hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D]'
                }`}
              >
                {tag === '전체' ? '전체 보기' : `#${tag}`}
              </button>
            )
          })}
        </div>

        {(selectedTag !== '전체' || searchQuery.trim()) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F4ECEB] pt-3 text-xs text-[#64575A]">
            <div>
              검색 결과{' '}
              <strong className="text-[#8B1E2D]">{filteredItems.length}건</strong>
              {selectedTag !== '전체' && (
                <span>
                  {' '}
                  · 선택된 태그{' '}
                  <strong className="text-[#8B1E2D]">#{selectedTag}</strong>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedTag('전체')
                setSearchQuery('')
              }}
              className="font-semibold text-[#8B1E2D] underline-offset-2 hover:underline cursor-pointer"
            >
              필터 초기화
            </button>
          </div>
        )}
      </div>

      {/* Loading / Empty / Research Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="animate-pulse rounded-2xl border border-[#E5E1D8] bg-white p-6"
            >
              <div className="h-5 w-24 rounded bg-[#EFECE6]" />
              <div className="mt-4 h-6 w-3/4 rounded bg-[#EFECE6]" />
              <div className="mt-3 space-y-2">
                <div className="h-4 w-full rounded bg-[#F5F3EE]" />
                <div className="h-4 w-5/6 rounded bg-[#F5F3EE]" />
              </div>
              <div className="mt-5 flex gap-2">
                <div className="h-6 w-16 rounded-full bg-[#EFECE6]" />
                <div className="h-6 w-20 rounded-full bg-[#EFECE6]" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5D0C5] bg-white/90 px-6 py-16 text-center">
          <Database className="mx-auto h-9 w-9 text-[#8A919E]" />
          <p className="mt-3 text-base font-semibold text-[#2C3038]">
            아직 등록된 연구 자료가 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            {isAdmin
              ? '새 연구 자료를 직접 등록하거나, 의류학과 샘플 데이터 5건을 한 번에 채워 넣을 수 있습니다.'
              : '관리자가 연구 자료를 등록하면 이곳에 실시간으로 공개됩니다.'}
          </p>
          {isAdmin && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onAddClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B1E2D] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6E1622] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>첫 연구 자료 등록</span>
              </button>
              <button
                type="button"
                disabled={isSeeding}
                onClick={onSeedSampleData}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2D4D6] bg-[#FDF5F6] px-4 py-2.5 text-xs font-semibold text-[#8B1E2D] transition hover:bg-[#F9E4E7] disabled:opacity-60 cursor-pointer"
              >
                {isSeeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                <span>의류학과 샘플 5건 채우기</span>
              </button>
            </div>
          )}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D5D0C5] bg-white/80 px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#2C3038]">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            검색어를 바꾸거나 태그 필터를 해제해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTag('전체')
              setSearchQuery('')
            }}
            className="mt-4 rounded-lg border border-[#E2D4D6] bg-white px-4 py-2 text-xs font-semibold text-[#8B1E2D] transition hover:bg-[#FDF2F4] cursor-pointer"
          >
            전체 연구 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between rounded-2xl border border-[#EAE1DF] bg-white p-6 shadow-[0_1px_3px_rgba(139,30,45,0.03)] transition duration-200 hover:-translate-y-0.5 hover:border-[#D7B9BE] hover:shadow-[0_10px_25px_rgba(139,30,45,0.08)]"
            >
              <div>
                {/* Meta row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-md bg-[#FDF2F4] px-2.5 py-1 text-xs font-semibold text-[#8B1E2D]">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-3 text-xs text-[#6B7280]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.year}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {item.researchers}
                    </span>
                  </div>
                </div>

                {/* Title & Summary */}
                <h3 className="mt-3.5 text-lg font-bold leading-snug text-[#1F242D] group-hover:text-[#8B1E2D]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4E5664]">
                  {item.summary}
                </p>

                {/* Clickable Tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(item.tags || []).map((tag) => {
                    const isSelected = selectedTag === tag
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleTagToggle(tag)}
                        title={`#${tag} 태그로 필터링`}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#8B1E2D] text-white'
                            : 'bg-[#F7F1F2] text-[#4A3D40] hover:bg-[#8B1E2D]/12 hover:text-[#8B1E2D]'
                        }`}
                      >
                        #{tag}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Card Footer: External link & Admin Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F4ECEB] pt-4">
                {item.linkUrl ? (
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B1E2D] underline-offset-4 transition hover:text-[#B5283B] hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.linkLabel || '외부 논문·파일 열기'}</span>
                  </a>
                ) : (
                  <span className="text-xs text-[#9AA0AC]">
                    연결된 외부 파일 없음
                  </span>
                )}

                {isAdmin && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditClick(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#5A4E51] transition hover:border-[#E8D5D8] hover:bg-[#FDF5F6] hover:text-[#8B1E2D] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>수정</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClick(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#6B7280] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>삭제</span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
