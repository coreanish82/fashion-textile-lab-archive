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
    <header className="sticky top-0 z-30 border-b border-[#E5E1D8] bg-[#FFFFFF]/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Row: Brand & Auth Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B2A4A] text-[#F7F6F2] shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-bold tracking-tight text-[#1B2A4A] sm:text-[26px] leading-none">
                Fashion &amp; Textile Lab Archive
              </h1>
              <p className="mt-1 text-xs font-medium text-[#646B78]">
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
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span>관리자 모드</span>
                    <span className="hidden text-emerald-700/80 sm:inline">
                      ({user.email})
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2DDD4] bg-[#F5F3EE] px-3 py-1.5 text-xs font-medium text-[#4B5260]">
                    <Eye className="h-3.5 w-3.5 text-[#6B7280]" />
                    <span>열람 전용</span>
                    <span className="hidden text-[#7A818E] sm:inline">
                      ({user.email})
                    </span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={onLogoutClick}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D3C8] bg-white px-3 py-1.5 text-xs font-medium text-[#3B4250] transition hover:border-[#1B2A4A]/40 hover:bg-[#F7F6F2] hover:text-[#1B2A4A] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onLoginClick}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1B2A4A]/20 bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#1B2A4A] transition hover:border-[#1B2A4A] hover:bg-[#1B2A4A] hover:text-white cursor-pointer"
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
                ? 'border-[#1B2A4A] text-[#1B2A4A]'
                : 'border-transparent text-[#6A717E] hover:border-[#CFCAC0] hover:text-[#2C3038]'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>연구 아카이브</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                activeTab === 'archive'
                  ? 'bg-[#1B2A4A] text-white'
                  : 'bg-[#EFECE6] text-[#5A6270] group-hover:bg-[#E5E1D8]'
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
                ? 'border-[#1B2A4A] text-[#1B2A4A]'
                : 'border-transparent text-[#6A717E] hover:border-[#CFCAC0] hover:text-[#2C3038]'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>콘텐츠 아이디어 &amp; 초고</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                activeTab === 'ideas'
                  ? 'bg-[#1B2A4A] text-white'
                  : 'bg-[#EFECE6] text-[#5A6270] group-hover:bg-[#E5E1D8]'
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
