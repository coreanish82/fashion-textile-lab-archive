import {
  BookOpen,
  FileText,
  LogIn,
  LogOut,
  Layers,
  ShieldCheck,
  Eye,
} from 'lucide-react'

export default function Header({
  activeTab,
  onTabChange,
  researchCount,
  ideaCount,
  user,
  isAdmin,
  authLoading,
  onLoginClick,
  onLogoutClick,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#EAE1DF] bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand & Auth Controls */}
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
                의류학과 연구 아카이브 &amp; 콘텐츠 아이디어 워크스페이스
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {authLoading ? (
              <div className="rounded-lg border border-[#E5E1D8] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#7A818E]">
                로그인 상태 확인 중...
              </div>
            ) : user ? (
              <div className="flex flex-wrap items-center gap-2">
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#EBC7CD] bg-[#FDF2F4] px-3 py-1.5 text-xs font-semibold text-[#8B1E2D]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#A82538]" />
                    <span>관리자 모드</span>
                    <span className="hidden text-[#8B1E2D]/80 sm:inline">
                      ({user.email})
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DDDD] bg-[#F8F4F4] px-3 py-1.5 text-xs font-medium text-[#524649]">
                    <Eye className="h-3.5 w-3.5 text-[#786A6D]" />
                    <span>열람 전용</span>
                    <span className="hidden text-[#85777A] sm:inline">
                      ({user.email})
                    </span>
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
                className="inline-flex items-center gap-2 rounded-lg border border-[#8B1E2D]/25 bg-[#FDF5F6] px-3.5 py-2 text-xs font-semibold text-[#8B1E2D] transition hover:border-[#8B1E2D] hover:bg-[#8B1E2D] hover:text-white cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>관리자 Google 로그인</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Row: Navigation Tabs */}
        <nav className="-mb-px flex gap-2 sm:gap-6" aria-label="메인 탭 메뉴">
          <button
            type="button"
            onClick={() => onTabChange('archive')}
            className={`group inline-flex items-center gap-2 border-b-2 px-2 py-3 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'archive'
                ? 'border-[#8B1E2D] text-[#8B1E2D]'
                : 'border-transparent text-[#6E6467] hover:border-[#D9C7CA] hover:text-[#2C2426]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>연구 아카이브</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                activeTab === 'archive'
                  ? 'bg-[#8B1E2D] text-white'
                  : 'bg-[#F4ECEB] text-[#66585B] group-hover:bg-[#EBDCDF]'
              }`}
            >
              {researchCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`group inline-flex items-center gap-2 border-b-2 px-2 py-3 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'ideas'
                ? 'border-[#8B1E2D] text-[#8B1E2D]'
                : 'border-transparent text-[#6E6467] hover:border-[#D9C7CA] hover:text-[#2C2426]'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>콘텐츠 아이디어 &amp; 초고</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                activeTab === 'ideas'
                  ? 'bg-[#8B1E2D] text-white'
                  : 'bg-[#F4ECEB] text-[#66585B] group-hover:bg-[#EBDCDF]'
              }`}
            >
              {ideaCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  )
}
