import {
  Briefcase,
  FlaskConical,
  FileText,
  Presentation,
  GraduationCap,
  Lightbulb,
  LogIn,
  LogOut,
  Layers,
  ShieldCheck,
  Eye,
  Sparkles,
} from 'lucide-react'

export default function Header({
  activeTab,
  onTabChange,
  counts,
  user,
  isAdmin,
  authLoading,
  hasGeminiKey,
  onLoginClick,
  onLogoutClick,
  onAiSettingsClick,
}) {
  const tabs = [
    {
      id: 'projects',
      label: '연구과제 수행',
      icon: Briefcase,
      count: counts.projects,
    },
    {
      id: 'related',
      label: '관련연구',
      icon: FlaskConical,
      count: counts.related,
    },
    {
      id: 'publications',
      label: '출판 논문',
      icon: FileText,
      count: counts.publications,
    },
    {
      id: 'presentations',
      label: '학술발표',
      icon: Presentation,
      count: counts.presentations,
    },
    {
      id: 'courses',
      label: '강의',
      icon: GraduationCap,
      count: counts.courses,
    },
    {
      id: 'ideas',
      label: '콘텐츠 아이디어 & 초고',
      icon: Lightbulb,
      count: counts.ideas,
    },
  ]

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAE1DF] bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand & Auth / Admin-only AI Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B1E2D] text-[#FAF7F6] shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-bold tracking-tight text-[#8B1E2D] sm:text-[26px] leading-none">
                Fashion &amp; Textile Lab Archive
              </h1>
              <p className="mt-1 text-xs font-medium text-[#6C5E61]">
                의류학과 연구과제 · 관련연구 · 출판논문 · 강의 · AI 초고 스튜디오
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Admin-Only Gemini API Key Settings Button + Status Badge */}
            {isAdmin && (
              <button
                type="button"
                onClick={onAiSettingsClick}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  hasGeminiKey
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-[#E6C5CB] bg-[#FDF5F6] text-[#8B1E2D] hover:bg-[#F8E2E6]'
                }`}
                title="관리자 전용 Gemini API 키 설정"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI 설정(API 키)</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    hasGeminiKey
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#8B1E2D]/15 text-[#8B1E2D]'
                  }`}
                >
                  {hasGeminiKey ? 'API 키 연결됨' : 'API 키 미등록'}
                </span>
              </button>
            )}

            {authLoading ? (
              <div className="rounded-lg border border-[#E5E1D8] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#7A818E]">
                확인 중...
              </div>
            ) : user ? (
              <div className="flex flex-wrap items-center gap-2">
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#EBC7CD] bg-[#FDF2F4] px-3 py-1.5 text-xs font-semibold text-[#8B1E2D]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#A82538]" />
                    <span>관리자 모드</span>
                    <span className="hidden text-[#8B1E2D]/80 lg:inline">
                      ({user.email})
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DDDD] bg-[#F8F4F4] px-3 py-1.5 text-xs font-medium text-[#524649]">
                    <Eye className="h-3.5 w-3.5 text-[#786A6D]" />
                    <span>열람 전용</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={onLogoutClick}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFD2D4] bg-white px-3 py-1.5 text-xs font-medium text-[#463B3E] transition hover:border-[#8B1E2D]/40 hover:bg-[#FDF2F4] hover:text-[#8B1E2D] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onLoginClick}
                className="inline-flex items-center gap-2 rounded-lg border border-[#8B1E2D]/25 bg-[#FDF5F6] px-3.5 py-1.5 text-xs font-semibold text-[#8B1E2D] transition hover:border-[#8B1E2D] hover:bg-[#8B1E2D] hover:text-white cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>관리자 로그인</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Row: 5 Main Navigation Tabs */}
        <nav
          className="-mb-px flex gap-1 overflow-x-auto sm:gap-4"
          aria-label="메인 섹션 메뉴"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`group inline-flex shrink-0 items-center gap-2 border-b-2 px-2 py-3 text-sm font-semibold transition cursor-pointer ${
                  isActive
                    ? 'border-[#8B1E2D] text-[#8B1E2D]'
                    : 'border-transparent text-[#6E6467] hover:border-[#D9C7CA] hover:text-[#2C2426]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    isActive
                      ? 'bg-[#8B1E2D] text-white'
                      : 'bg-[#F4ECEB] text-[#66585B] group-hover:bg-[#EBDCDF]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
