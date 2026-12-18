import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Firebase 프로젝트 설정 (Spark 무료 요금제: Auth + Cloud Firestore 전용)
const firebaseConfig = {
  apiKey: 'AIzaSyBz0emJNBHSDY8zwfkXY8YxMsmPo75W7uM',
  authDomain: 'ts-lab-homepage.firebaseapp.com',
  projectId: 'ts-lab-homepage',
  storageBucket: 'ts-lab-homepage.firebasestorage.app',
  messagingSenderId: '1047178949388',
  appId: '1:1047178949388:web:afcd590b3777a7c5f10f29',
}

// 관리자 권한이 부여된 구글 이메일 주소
export const ADMIN_EMAIL = 'ericasoheelee@gmail.com'

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

export const db = getFirestore(app)
