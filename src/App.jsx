import { useState, useRef, useEffect } from 'react'
import {
  CheckCircle2,
  Info,
  AlertCircle,
  Database,
  Loader2,
} from 'lucide-react'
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
import { getSavedGeminiKey, saveGeminiKey } from './utils/aiService'
import Header from './components/Header'
import ProjectsSection from './components/ProjectsSection'
import RelatedStudiesSection from './components/RelatedStudiesSection'
import PublicationsSection from './components/PublicationsSection'
import CoursesSection from './components/CoursesSection'
import AiSettingsModal from './components/AiSettingsModal'
import ConfirmModal from './components/ConfirmModal'
import {
  INITIAL_PROJECTS,
  INITIAL_RELATED_STUDIES,
  INITIAL_PUBLICATIONS,
  INITIAL_COURSES,
} from './data/sampleData'

export default function App() {
  const [activeTab, setActiveTab] = useState('projects')

  // Auth state
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  // Gemini API Key (browser local only, never in .env or GitHub)
  const [geminiApiKey, setGeminiApiKey] = useState(() => getSavedGeminiKey())
  const [isAiSettingsOpen, setIsAiSettingsOpen] = useState(false)

  // Firestore real-time collections
  const [projects, setProjects] = useState([])
  const [relatedStudies, setRelatedStudies] = useState([])
  const [aiInsights, setAiInsights] = useState([])
  const [publications, setPublications] = useState([])
  const [courses, setCourses] = useState([])

  const [loadingMap, setLoadingMap] = useState({
    projects: true,
    related: true,
    publications: true,
    courses: true,
  })
  const [firestoreError, setFirestoreError] = useState('')

  // Action states
  const [isSaving, setIsSaving] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Toast feedback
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
    }, 3800)
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  // Subscribe to Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })
    return () => unsub()
  }, [])

  // Subscribe to all Firestore collections in real time
  useEffect(() => {
    const handleSnapError = (label, err) => {
      console.error(`Firestore ${label} error:`, err)
      if (err.code === 'permission-denied') {
        setFirestoreError(
          'Firestore 읽기 권한이 차단되어 있습니다. Firebase 콘솔 → Firestore Database → 규칙(Rules) 탭을 확인해 주세요.',
        )
      }
    }

    const unsubProjects = onSnapshot(
      query(collection(db, 'research_projects'), orderBy('createdAt', 'desc')),
      (snap) => {
        setProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoadingMap((prev) => ({ ...prev, projects: false }))
        setFirestoreError('')
      },
      (err) => {
        handleSnapError('research_projects', err)
        setLoadingMap((prev) => ({ ...prev, projects: false }))
      },
    )

    const unsubRelated = onSnapshot(
      query(collection(db, 'related_studies'), orderBy('createdAt', 'desc')),
      (snap) => {
        setRelatedStudies(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoadingMap((prev) => ({ ...prev, related: false }))
      },
      (err) => {
        handleSnapError('related_studies', err)
        setLoadingMap((prev) => ({ ...prev, related: false }))
      },
    )

    const unsubInsights = onSnapshot(
      query(collection(db, 'ai_insights'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAiInsights(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      },
      (err) => handleSnapError('ai_insights', err),
    )

    const unsubPubs = onSnapshot(
      query(collection(db, 'publications'), orderBy('createdAt', 'desc')),
      (snap) => {
        setPublications(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoadingMap((prev) => ({ ...prev, publications: false }))
      },
      (err) => {
        handleSnapError('publications', err)
        setLoadingMap((prev) => ({ ...prev, publications: false }))
      },
    )

    const unsubCourses = onSnapshot(
      query(collection(db, 'courses'), orderBy('createdAt', 'asc')),
      (snap) => {
        setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoadingMap((prev) => ({ ...prev, courses: false }))
      },
      (err) => {
        handleSnapError('courses', err)
        setLoadingMap((prev) => ({ ...prev, courses: false }))
      },
    )

    return () => {
      unsubProjects()
      unsubRelated()
      unsubInsights()
      unsubPubs()
      unsubCourses()
    }
  }, [])

  // Google Auth handlers
  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const email = result.user?.email || ''
      if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        showToast('관리자 계정으로 로그인되었습니다. 모든 메뉴 편집이 가능합니다.')
      } else {
        showToast(
          '관리자 계정이 아니므로 열람 전용 모드로 이용하실 수 있습니다.',
          'info',
        )
      }
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') return
      if (error.code === 'auth/unauthorized-domain') {
        showToast(
          '승인되지 않은 도메인입니다. Firebase 콘솔 승인된 도메인 설정을 확인해 주세요.',
          'error',
        )
      } else {
        showToast('Google 로그인 중 오류가 발생했습니다.', 'error')
      }
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
    showToast('로그아웃되었습니다. 일반 열람 모드로 전환합니다.', 'info')
  }

  const handleSaveGeminiKey = (newKey) => {
    saveGeminiKey(newKey)
    setGeminiApiKey(newKey)
    showToast(
      newKey
        ? 'Gemini API 키가 현재 브라우저에 저장되었습니다.'
        : 'Gemini API 키가 삭제되었습니다. 기본 스마트 분석 모드로 동작합니다.',
      'info',
    )
  }

  // Generic Firestore Save helper
  const saveToCollection = async (collectionName, payload, docId, label) => {
    if (!isAdmin) {
      showToast('관리자만 저장할 수 있습니다.', 'error')
      return false
    }
    setIsSaving(true)
    try {
      if (docId) {
        await updateDoc(doc(db, collectionName, docId), {
          ...payload,
          updatedAt: serverTimestamp(),
        })
        showToast(`${label} 항목이 수정되었습니다.`)
      } else {
        await addDoc(collection(db, collectionName), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
        showToast(`새 ${label} 항목이 Firestore에 등록되었습니다.`)
      }
      return true
    } catch (err) {
      console.error(`Save ${collectionName} error:`, err)
      showToast(
        err.code === 'permission-denied'
          ? '쓰기 권한이 없습니다. Firestore 보안 규칙을 확인해 주세요.'
          : '저장 중 오류가 발생했습니다.',
        'error',
      )
      return false
    } finally {
      setIsSaving(false)
    }
  }

  // Generic Delete confirm handler
  const handleConfirmDelete = async () => {
    if (!deleteTarget || !isAdmin) return
    try {
      await deleteDoc(doc(db, deleteTarget.collectionName, deleteTarget.id))
      showToast(`${deleteTarget.label} 항목이 삭제되었습니다.`)
    } catch (err) {
      console.error('Delete error:', err)
      showToast('삭제 중 오류가 발생했습니다.', 'error')
    } finally {
      setDeleteTarget(null)
    }
  }

  // Seed helpers (Admin only)
  const seedCollection = async (collectionName, items, label, reverseOrder = true) => {
    if (!isAdmin) return
    setIsSeeding(true)
    try {
      const list = reverseOrder ? [...items].reverse() : [...items]
      for (const item of list) {
        const { id: _ignore, ...rest } = item
        await addDoc(collection(db, collectionName), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      showToast(`${label} 샘플 데이터가 Firestore에 저장되었습니다.`)
    } catch (err) {
      console.error(`Seed ${collectionName} error:`, err)
      showToast('샘플 저장 중 오류가 발생했습니다.', 'error')
    } finally {
      setIsSeeding(false)
    }
  }

  const handleSeedAllSections = async () => {
    if (!isAdmin) return
    setIsSeeding(true)
    try {
      if (projects.length === 0) {
        for (const item of [...INITIAL_PROJECTS].reverse()) {
          const { id: _ignore, ...rest } = item
          await addDoc(collection(db, 'research_projects'), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        }
      }
      if (relatedStudies.length === 0) {
        for (const item of [...INITIAL_RELATED_STUDIES].reverse()) {
          const { id: _ignore, ...rest } = item
          await addDoc(collection(db, 'related_studies'), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        }
      }
      if (publications.length === 0) {
        for (const item of [...INITIAL_PUBLICATIONS].reverse()) {
          const { id: _ignore, ...rest } = item
          await addDoc(collection(db, 'publications'), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        }
      }
      if (courses.length === 0) {
        for (const item of INITIAL_COURSES) {
          const { id: _ignore, ...rest } = item
          await addDoc(collection(db, 'courses'), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        }
      }
      showToast(
        '4개 메뉴(과제 3 · 관련연구 4 · 논문 3 · 학부6/대학원8 강의) 샘플을 모두 채웠습니다!',
      )
    } catch (err) {
      console.error('Seed all error:', err)
      showToast('샘플 채우기 중 오류가 발생했습니다.', 'error')
    } finally {
      setIsSeeding(false)
    }
  }

  const allLoaded =
    !loadingMap.projects &&
    !loadingMap.related &&
    !loadingMap.publications &&
    !loadingMap.courses
  const anyEmpty =
    allLoaded &&
    (projects.length === 0 ||
      relatedStudies.length === 0 ||
      publications.length === 0 ||
      courses.length === 0)

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F6] text-[#1F242D]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={{
          projects: projects.length,
          related: relatedStudies.length,
          publications: publications.length,
          courses: courses.length,
        }}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        hasGeminiKey={Boolean(geminiApiKey)}
        onLoginClick={handleGoogleLogin}
        onLogoutClick={handleLogout}
        onAiSettingsClick={() => setIsAiSettingsOpen(true)}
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

        {/* Admin Quick-Seed Helper Bar if any new section is empty */}
        {isAdmin && anyEmpty && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EBCBD1] bg-[#FDF4F6] px-5 py-3.5 text-xs text-[#5E2832]">
            <div>
              <strong className="text-[#8B1E2D]">관리자 빠른 시작:</strong>{' '}
              아직 비어 있는 메뉴(연구과제 3 · 관련연구 4 · 출판논문 3 · 학부6/대학원8 강의)에 의류학과 샘플 데이터를 한 번에 채워 넣고 바로 수정해 보세요.
            </div>
            <button
              type="button"
              disabled={isSeeding}
              onClick={handleSeedAllSections}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#8B1E2D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#6E1622] disabled:opacity-60 cursor-pointer"
            >
              {isSeeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Database className="h-3.5 w-3.5" />
              )}
              <span>비어 있는 메뉴 샘플 한 번에 채우기</span>
            </button>
          </div>
        )}

        {activeTab === 'projects' && (
          <ProjectsSection
            projects={projects}
            loading={loadingMap.projects}
            isAdmin={isAdmin}
            isSaving={isSaving}
            isSeeding={isSeeding}
            onSaveProject={(payload, docId) =>
              saveToCollection('research_projects', payload, docId, '연구과제')
            }
            onDeleteRequest={(item) =>
              setDeleteTarget({
                collectionName: 'research_projects',
                id: item.id,
                title: item.title,
                label: '연구과제',
              })
            }
            onSeedProjects={() =>
              seedCollection('research_projects', INITIAL_PROJECTS, '연구과제 3건', true)
            }
          />
        )}

        {activeTab === 'related' && (
          <RelatedStudiesSection
            records={relatedStudies}
            projects={projects}
            savedInsights={aiInsights}
            loading={loadingMap.related}
            isAdmin={isAdmin}
            isSaving={isSaving}
            isSeeding={isSeeding}
            geminiApiKey={geminiApiKey}
            onOpenAiSettings={() => setIsAiSettingsOpen(true)}
            onSaveRecord={(payload, docId) =>
              saveToCollection('related_studies', payload, docId, '관련연구·미팅')
            }
            onDeleteRecordRequest={(item) =>
              setDeleteTarget({
                collectionName: 'related_studies',
                id: item.id,
                title: item.title,
                label: '관련연구·미팅 기록',
              })
            }
            onSaveAiInsight={(payload) =>
              saveToCollection('ai_insights', payload, null, 'AI 후속 연구 분석')
            }
            onDeleteInsightRequest={(item) =>
              setDeleteTarget({
                collectionName: 'ai_insights',
                id: item.id,
                title: item.focusQuestion || 'AI 분석 리포트',
                label: 'AI 분석 이력',
              })
            }
            onSeedRecords={() =>
              seedCollection(
                'related_studies',
                INITIAL_RELATED_STUDIES,
                '관련연구·미팅 4건',
                true,
              )
            }
            onNotify={showToast}
          />
        )}

        {activeTab === 'publications' && (
          <PublicationsSection
            publications={publications}
            loading={loadingMap.publications}
            isAdmin={isAdmin}
            isSaving={isSaving}
            isSeeding={isSeeding}
            geminiApiKey={geminiApiKey}
            onSavePublication={(payload, docId) =>
              saveToCollection('publications', payload, docId, '출판 논문')
            }
            onDeleteRequest={(item) =>
              setDeleteTarget({
                collectionName: 'publications',
                id: item.id,
                title: item.title,
                label: '출판 논문',
              })
            }
            onSeedPublications={() =>
              seedCollection('publications', INITIAL_PUBLICATIONS, '출판 논문 3편', true)
            }
            onNotify={showToast}
          />
        )}

        {activeTab === 'courses' && (
          <CoursesSection
            courses={courses}
            projects={projects}
            publications={publications}
            loading={loadingMap.courses}
            isAdmin={isAdmin}
            isSaving={isSaving}
            isSeeding={isSeeding}
            onSaveCourse={(payload, docId) =>
              saveToCollection('courses', payload, docId, '강의')
            }
            onDeleteRequest={(item) =>
              setDeleteTarget({
                collectionName: 'courses',
                id: item.id,
                title: item.title,
                label: '강의',
              })
            }
            onSeedCourses={() =>
              seedCollection(
                'courses',
                INITIAL_COURSES,
                '학부 6과목 + 대학원 8과목',
                false,
              )
            }
            onNavigateTab={setActiveTab}
          />
        )}
      </main>

      <footer className="border-t border-[#EAE1DF] bg-white/75 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#6B7280] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-[#3B4250]">
            Fashion &amp; Textile Lab Archive · 의류학과 연구실 아카이브
          </p>
          <p>
            Firebase Cloud Firestore 실시간 연동 · 브라우저 PDF 파싱 &amp; AI 후속 연구 도출
          </p>
        </div>
      </footer>

      {/* AI Key Settings Modal */}
      <AiSettingsModal
        isOpen={isAiSettingsOpen}
        currentKey={geminiApiKey}
        onSave={handleSaveGeminiKey}
        onClose={() => setIsAiSettingsOpen(false)}
      />

      {/* Delete Confirm Modal */}
      {isAdmin && (
        <ConfirmModal
          isOpen={Boolean(deleteTarget)}
          title={`${deleteTarget?.label || '항목'}을(를) 삭제할까요?`}
          message={
            deleteTarget
              ? `「${deleteTarget.title}」 항목이 Firestore 데이터베이스에서 영구 삭제됩니다.`
              : ''
          }
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.tone === 'error'
              ? 'border-red-400/40 bg-[#991B1B]'
              : 'border-[#8B1E2D]/20 bg-[#8B1E2D]'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-200" />
          ) : toast.tone === 'info' ? (
            <Info className="h-4 w-4 shrink-0 text-rose-200" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-rose-100" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}
