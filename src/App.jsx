import { useState, useRef, useEffect } from 'react'
import { CheckCircle2, Info, AlertCircle } from 'lucide-react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore'
import { auth, googleProvider, db, ADMIN_EMAIL } from './firebase'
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

  // Auth state
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Firestore real-time state
  const [researchItems, setResearchItems] = useState([])
  const [contentIdeas, setContentIdeas] = useState([])
  const [researchLoading, setResearchLoading] = useState(true)
  const [ideasLoading, setIdeasLoading] = useState(true)
  const [firestoreError, setFirestoreError] = useState('')

  // Modals & action states
  const [isResearchModalOpen, setIsResearchModalOpen] = useState(false)
  const [editingResearch, setEditingResearch] = useState(null)

  const [isIdeaModalOpen, setIsIdeaModalOpen] = useState(false)
  const [editingIdea, setEditingIdea] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)

  // Toast feedback state
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  )

  const showToast = (message, tone = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ message, tone })
    toastTimerRef.current = setTimeout(() => {
      setToast(null)
    }, 3600)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  // Subscribe to Firestore research_items (real-time)
  useEffect(() => {
    const q = query(
      collection(db, 'research_items'),
      orderBy('createdAt', 'desc'),
    )
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        setResearchItems(docs)
        setResearchLoading(false)
        setFirestoreError('')
      },
      (error) => {
        console.error('Firestore research_items error:', error)
        setResearchLoading(false)
        if (error.code === 'permission-denied') {
          setFirestoreError(
            'Firestore 읽기 권한이 아직 열려 있지 않습니다. Firebase 콘솔의 Firestore Database → 규칙(Rules) 탭에 안내된 보안 규칙을 붙여넣고 게시해 주세요.',
          )
        } else {
          setFirestoreError('연구 자료를 불러오는 중 오류가 발생했습니다.')
        }
      },
    )
    return () => unsubscribe()
  }, [])

  // Subscribe to Firestore content_ideas (real-time)
  useEffect(() => {
    const q = query(
      collection(db, 'content_ideas'),
      orderBy('createdAt', 'desc'),
    )
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        setContentIdeas(docs)
        setIdeasLoading(false)
      },
      (error) => {
        console.error('Firestore content_ideas error:', error)
        setIdeasLoading(false)
      },
    )
    return () => unsubscribe()
  }, [])

  // Google Sign-In
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const signedInEmail = result.user?.email || ''
      if (signedInEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        showToast('관리자 계정으로 로그인되었습니다. 작성·수정·삭제가 가능합니다.')
      } else {
        showToast(
          '관리자 계정이 아니므로 열람 전용 모드로 이용하실 수 있습니다.',
          'info',
        )
      }
    } catch (error) {
      console.error('Google sign-in error:', error)
      if (error.code === 'auth/popup-closed-by-user') {
        return
      }
      if (error.code === 'auth/unauthorized-domain') {
        showToast(
          '승인되지 않은 도메인입니다. Firebase 콘솔 → Authentication → 설정 → 승인된 도메인에 현재 주소를 추가해 주세요.',
          'error',
        )
      } else if (error.code === 'auth/popup-blocked') {
        showToast(
          '브라우저 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해 주세요.',
          'error',
        )
      } else {
        showToast('Google 로그인 중 오류가 발생했습니다. 다시 시도해 주세요.', 'error')
      }
    }
  }

  // Logout
  const handleLogout = async () => {
    try {
      await signOut(auth)
      showToast('로그아웃되었습니다. 일반 열람 모드로 전환합니다.', 'info')
    } catch (error) {
      console.error('Sign-out error:', error)
      showToast('로그아웃 중 오류가 발생했습니다.', 'error')
    }
  }

  // Research CRUD (Admin Only)
  const handleSaveResearch = async (item) => {
    if (!isAdmin) {
      showToast('관리자만 연구 자료를 저장할 수 있습니다.', 'error')
      return
    }
    setIsSaving(true)
    try {
      const payload = {
        title: item.title,
        summary: item.summary,
        researchers: item.researchers,
        year: item.year,
        category: item.category,
        tags: item.tags,
        linkUrl: item.linkUrl,
        linkLabel: item.linkLabel,
        updatedAt: serverTimestamp(),
      }

      if (editingResearch?.id) {
        await updateDoc(doc(db, 'research_items', editingResearch.id), payload)
        showToast('연구 자료가 Firestore에 수정 저장되었습니다.')
      } else {
        await addDoc(collection(db, 'research_items'), {
          ...payload,
          createdAt: serverTimestamp(),
        })
        showToast('새 연구 자료가 Firestore에 등록되었습니다.')
      }
      setIsResearchModalOpen(false)
      setEditingResearch(null)
    } catch (error) {
      console.error('Save research error:', error)
      showToast(
        error.code === 'permission-denied'
          ? '쓰기 권한이 없습니다. Firestore 보안 규칙과 관리자 계정을 확인해 주세요.'
          : '저장 중 오류가 발생했습니다.',
        'error',
      )
    } finally {
      setIsSaving(false)
    }
  }

  // Idea CRUD (Admin Only)
  const handleSaveIdea = async (idea) => {
    if (!isAdmin) {
      showToast('관리자만 콘텐츠 아이디어를 저장할 수 있습니다.', 'error')
      return
    }
    setIsSaving(true)
    try {
      const payload = {
        title: idea.title,
        category: idea.category,
        status: idea.status,
        author: idea.author,
        target: idea.target,
        updatedAt: idea.updatedAt,
        content: idea.content,
        modifiedAt: serverTimestamp(),
      }

      if (editingIdea?.id) {
        await updateDoc(doc(db, 'content_ideas', editingIdea.id), payload)
        showToast('콘텐츠 아이디어·초고가 Firestore에 수정 저장되었습니다.')
      } else {
        await addDoc(collection(db, 'content_ideas'), {
          ...payload,
          createdAt: serverTimestamp(),
        })
        showToast('새 콘텐츠 아이디어가 Firestore에 저장되었습니다.')
      }
      setIsIdeaModalOpen(false)
      setEditingIdea(null)
    } catch (error) {
      console.error('Save idea error:', error)
      showToast(
        error.code === 'permission-denied'
          ? '쓰기 권한이 없습니다. Firestore 보안 규칙과 관리자 계정을 확인해 주세요.'
          : '저장 중 오류가 발생했습니다.',
        'error',
      )
    } finally {
      setIsSaving(false)
    }
  }

  // Confirm Delete (Admin Only)
  const handleConfirmDelete = async () => {
    if (!deleteTarget || !isAdmin) return
    try {
      if (deleteTarget.type === 'research') {
        await deleteDoc(doc(db, 'research_items', deleteTarget.item.id))
        showToast('연구 자료가 삭제되었습니다.')
      } else if (deleteTarget.type === 'idea') {
        await deleteDoc(doc(db, 'content_ideas', deleteTarget.item.id))
        showToast('콘텐츠 아이디어가 삭제되었습니다.')
      }
    } catch (error) {
      console.error('Delete error:', error)
      showToast('삭제 중 오류가 발생했습니다. 보안 규칙을 확인해 주세요.', 'error')
    } finally {
      setDeleteTarget(null)
    }
  }

  // Admin 1-click Sample Seeding into Firestore
  const handleSeedResearchSamples = async () => {
    if (!isAdmin) return
    setIsSeeding(true)
    try {
      for (const item of [...INITIAL_RESEARCH_ITEMS].reverse()) {
        const { id: _unused, ...rest } = item
        await addDoc(collection(db, 'research_items'), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      showToast('의류학과 샘플 연구 자료 5건이 Firestore에 저장되었습니다.')
    } catch (error) {
      console.error('Seed research error:', error)
      showToast(
        '샘플 등록에 실패했습니다. Firestore 보안 규칙이 게시되었는지 확인해 주세요.',
        'error',
      )
    } finally {
      setIsSeeding(false)
    }
  }

  const handleSeedIdeaSamples = async () => {
    if (!isAdmin) return
    setIsSeeding(true)
    try {
      for (const idea of [...INITIAL_CONTENT_IDEAS].reverse()) {
        const { id: _unused, ...rest } = idea
        await addDoc(collection(db, 'content_ideas'), {
          ...rest,
          createdAt: serverTimestamp(),
          modifiedAt: serverTimestamp(),
        })
      }
      showToast('연구실 샘플 아이디어 4건이 Firestore에 저장되었습니다.')
    } catch (error) {
      console.error('Seed ideas error:', error)
      showToast(
        '샘플 등록에 실패했습니다. Firestore 보안 규칙이 게시되었는지 확인해 주세요.',
        'error',
      )
    } finally {
      setIsSeeding(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#1F242D]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        researchCount={researchItems.length}
        ideaCount={contentIdeas.length}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLoginClick={handleGoogleLogin}
        onLogoutClick={handleLogout}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {firestoreError && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Firestore 연결 안내</p>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
                {firestoreError}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'archive' ? (
          <ResearchArchive
            items={researchItems}
            loading={researchLoading}
            isAdmin={isAdmin}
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
            onSeedSampleData={handleSeedResearchSamples}
            isSeeding={isSeeding}
          />
        ) : (
          <ContentStudio
            ideas={contentIdeas}
            loading={ideasLoading}
            isAdmin={isAdmin}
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
            onSeedSampleIdeas={handleSeedIdeaSamples}
            isSeeding={isSeeding}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E1D8] bg-white/70 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#6B7280] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-[#3B4250]">
            Fashion &amp; Textile Lab Archive · 의류학과 연구실 아카이브
          </p>
          <p>
            Firebase Cloud Firestore 실시간 연동 · 관리자는 Google 로그인 후 편집 가능
          </p>
        </div>
      </footer>

      {/* Admin Modals */}
      {isAdmin && (
        <>
          <ResearchModal
            isOpen={isResearchModalOpen}
            initialData={editingResearch}
            isSaving={isSaving}
            onSave={handleSaveResearch}
            onClose={() => {
              setIsResearchModalOpen(false)
              setEditingResearch(null)
            }}
          />

          <IdeaModal
            isOpen={isIdeaModalOpen}
            initialData={editingIdea}
            isSaving={isSaving}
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
                ? `「${deleteTarget.item.title}」 항목이 Firestore 데이터베이스에서 영구 삭제됩니다.`
                : ''
            }
            onConfirm={handleConfirmDelete}
            onCancel={() => setDeleteTarget(null)}
          />
        </>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.tone === 'error'
              ? 'border-rose-400/30 bg-rose-700'
              : 'border-[#1B2A4A]/15 bg-[#1B2A4A]'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-200" />
          ) : toast.tone === 'info' ? (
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
