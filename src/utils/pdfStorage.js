import {
  collection,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

// 무료 Spark 요금제(Cloud Firestore)에서 안전하게 저장할 수 있는 최대 PDF 크기: 5MB
export const MAX_FIRESTORE_PDF_BYTES = 5 * 1024 * 1024
// 문서당 1MiB 제한을 안전하게 피하기 위한 청크 크기 (~550KB 문자열)
const CHUNK_CHAR_SIZE = 550000

/**
 * File 객체 -> Base64 문자열 변환
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      const base64 = result.includes(',') ? result.split(',')[1] : result
      resolve(base64)
    }
    reader.onerror = () => reject(new Error('PDF 파일을 읽지 못했습니다.'))
    reader.readAsDataURL(file)
  })
}

/**
 * Base64 문자열 -> Blob -> 브라우저 파일 다운로드 트리거
 */
function triggerBlobDownload(base64, fileName) {
  const binaryStr = atob(base64)
  const len = binaryStr.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binaryStr.charCodeAt(i)
  }
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const blobUrl = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = fileName || 'publication.pdf'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(blobUrl), 3000)
}

/**
 * PDF를 Firestore `publication_pdf_chunks` 컬렉션에 분할 저장합니다.
 */
export async function savePdfChunksToFirestore(publicationId, file) {
  if (file.size > MAX_FIRESTORE_PDF_BYTES) {
    throw new Error(
      '5MB를 초과하는 PDF는 무료 데이터베이스에 직접 저장할 수 없습니다. Google Drive에 올린 뒤 PDF 다운로드 링크에 붙여넣어 주세요.',
    )
  }

  // 기존 청크가 있다면 먼저 정리
  await deletePdfChunksFromFirestore(publicationId)

  const base64 = await fileToBase64(file)
  const totalChunks = Math.ceil(base64.length / CHUNK_CHAR_SIZE)

  const batch = writeBatch(db)
  for (let i = 0; i < totalChunks; i += 1) {
    const chunkData = base64.slice(
      i * CHUNK_CHAR_SIZE,
      (i + 1) * CHUNK_CHAR_SIZE,
    )
    const chunkRef = doc(db, 'publication_pdf_chunks', `${publicationId}_${i}`)
    batch.set(chunkRef, {
      publicationId,
      index: i,
      data: chunkData,
    })
  }
  await batch.commit()

  return {
    pdfStored: true,
    pdfChunkCount: totalChunks,
    pdfFileSize: file.size,
    pdfFileName: file.name,
  }
}

/**
 * Firestore에 저장된 PDF 청크를 읽어와 즉시 다운로드합니다.
 */
export async function downloadPdfFromFirestore(publicationId, fileName) {
  const q = query(
    collection(db, 'publication_pdf_chunks'),
    where('publicationId', '==', publicationId),
  )
  const snap = await getDocs(q)
  if (snap.empty) {
    throw new Error('저장된 PDF 데이터를 찾을 수 없습니다.')
  }

  const chunks = snap.docs
    .map((d) => d.data())
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
  const fullBase64 = chunks.map((c) => c.data || '').join('')
  triggerBlobDownload(fullBase64, fileName || 'paper.pdf')
}

/**
 * 논문 삭제 또는 PDF 교체 시 기존 청크 문서를 정리합니다.
 */
export async function deletePdfChunksFromFirestore(publicationId) {
  const q = query(
    collection(db, 'publication_pdf_chunks'),
    where('publicationId', '==', publicationId),
  )
  const snap = await getDocs(q)
  if (snap.empty) return

  const batch = writeBatch(db)
  snap.docs.forEach((docSnap) => batch.delete(docSnap.ref))
  await batch.commit()
}

/**
 * Google Drive 파일 공유 링크를 직접 다운로드 링크로 자동 변환합니다.
 */
export function normalizePdfDownloadUrl(url) {
  const trimmed = (url || '').trim()
  if (!trimmed) return ''

  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/i)
  if (driveMatch && driveMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveMatch[1]}`
  }

  const driveOpenMatch = trimmed.match(/drive\.google\.com\/open\?id=([^&]+)/i)
  if (driveOpenMatch && driveOpenMatch[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveOpenMatch[1]}`
  }

  return trimmed
}

export function formatFileSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
