import { useState, useRef, useEffect } from 'react'
import { CheckCircle2, Info } from 'lucide-react'
import Header from './components/Header'
import ResearchArchive from './components/ResearchArchive'
import ResearchModal from './components/ResearchModal'
import ContentStudio from './components/ContentStudio'
import IdeaModal from './components/IdeaModal'
import ConfirmModal from './components/ConfirmModal'
import {
  INITIAL_RESEARCH_ITEMS,
  INITIAL_CONTENT_IDEAS,
} from './data/sampleData'

export default function App() {
  const [activeTab, setActiveTab] = useState('archive')

  // In-memory state (Stage 1 prototype)
  const [researchItems, setResearchItems] = useState(INITIAL_RESEARCH_ITEMS)
  const [contentIdeas, setContentIdeas] = useState(INITIAL_CONTENT_IDEAS)

  // Research modal state
  const [isResearchModalOpen, setIsResearchModalOpen] = useState(false)
  const [editingResearch, setEditingResearch] = useState(null)

  // Idea modal state
  const [isIdeaModalOpen, setIsIdeaModalOpen] = useState(false)
  const [editingIdea, setEditingIdea] = useState(null)

  // Delete confirm modal state
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Toast feedback state
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = (message, tone = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ message, tone })
    toastTimerRef.current = setTimeout(() => {
      setToast(null)
    }, 3200)
  }

  // Research CRUD
  const handleSaveResearch = (item) => {
    setResearchItems((prev) => {
      const exists = prev.some((r) => r.id === item.id)
      if (exists) {
        return prev.map((r) => (r.id === item.id ? item : r))
      }
      return [item, ...prev]
    })
    setIsResearchModalOpen(false)
    setEditingResearch(null)
    showToast(
      editingResearch
        ? '연구 자료가 수정되었습니다.'
        : '새 연구 자료가 등록되었습니다.',
    )
  }

  // Idea CRUD
  const handleSaveIdea = (idea) => {
    setContentIdeas((prev) => {
      const exists = prev.some((i) => i.id === idea.id)
      if (exists) {
        return prev.map((i) => (i.id === idea.id ? idea : i))
      }
      return [idea, ...prev]
    })
    setIsIdeaModalOpen(false)
    setEditingIdea(null)
    showToast(
      editingIdea
        ? '콘텐츠 아이디어·초고가 수정되었습니다.'
        : '새 콘텐츠 아이디어가 저장되었습니다.',
    )
  }

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    if (deleteTarget.type === 'research') {
      setResearchItems((prev) =>
        prev.filter((item) => item.id !== deleteTarget.item.id),
      )
      showToast('연구 자료가 삭제되었습니다.')
    } else if (deleteTarget.type === 'idea') {
      setContentIdeas((prev) =>
        prev.filter((item) => item.id !== deleteTarget.item.id),
      )
      showToast('콘텐츠 아이디어가 삭제되었습니다.')
    }
    setDeleteTarget(null)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#1F242D]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        researchCount={researchItems.length}
        ideaCount={contentIdeas.length}
        onAdminLoginClick={() =>
          showToast(
            '관리자 로그인은 2단계(Firebase 연동)에서 활성화될 예정입니다.',
            'info',
          )
        }
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'archive' ? (
          <ResearchArchive
            items={researchItems}
            onAddClick={() => {
              setEditingResearch(null)
              setIsResearchModalOpen(true)
            }}
            onEditClick={(item) => {
              setEditingResearch(item)
              setIsResearchModalOpen(true)
            }}
            onDeleteClick={(item) =>
              setDeleteTarget({ type: 'research', item })
            }
          />
        ) : (
          <ContentStudio
            ideas={contentIdeas}
            onAddClick={() => {
              setEditingIdea(null)
              setIsIdeaModalOpen(true)
            }}
            onEditClick={(item) => {
              setEditingIdea(item)
              setIsIdeaModalOpen(true)
            }}
            onDeleteClick={(item) => setDeleteTarget({ type: 'idea', item })}
            onAiBadgeClick={() =>
              showToast(
                'AI 초고 자동 생성 기능은 3단계(Gemini API 연동)에서 추가될 예정입니다.',
                'info',
              )
            }
          />
        )}
      </main>

      <footer className="border-t border-[#E5E1D8] bg-white/70 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#6B7280] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-[#3B4250]">
            Fashion &amp; Textile Lab Archive · 의류학과 연구실 프로토타입 (1단계)
          </p>
          <p>
            현재 샘플 데이터 기반 브라우저 메모리 상태로 동작합니다 (2단계 DB · 3단계 AI 연동 예정)
          </p>
        </div>
      </footer>

      {/* Modals */}
      <ResearchModal
        isOpen={isResearchModalOpen}
        initialData={editingResearch}
        onSave={handleSaveResearch}
        onClose={() => {
          setIsResearchModalOpen(false)
          setEditingResearch(null)
        }}
      />

      <IdeaModal
        isOpen={isIdeaModalOpen}
        initialData={editingIdea}
        onSave={handleSaveIdea}
        onClose={() => {
          setIsIdeaModalOpen(false)
          setEditingIdea(null)
        }}
        onAiBadgeClick={() =>
          showToast(
            'AI 초고 자동 생성 기능은 3단계(Gemini API 연동)에서 추가될 예정입니다.',
            'info',
          )
        }
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget?.type === 'research'
            ? '연구 자료를 삭제할까요?'
            : '콘텐츠 아이디어를 삭제할까요?'
        }
        message={
          deleteTarget
            ? `「${deleteTarget.item.title}」 항목이 목록에서 삭제됩니다. (1단계 프로토타입에서는 페이지를 새로고침하면 초기 샘플 데이터가 다시 복원됩니다.)`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-[#1B2A4A]/15 bg-[#1B2A4A] px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          {toast.tone === 'info' ? (
            <Info className="h-4 w-4 shrink-0 text-sky-300" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}
