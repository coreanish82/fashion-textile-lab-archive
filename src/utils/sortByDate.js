/**
 * 다양한 날짜/기간 문자열("2026-11-14", "2025.03 ~ 2028.02", "2026.05", "2026년 4월", "2025")에서
 * 비교 가능한 숫자 키(YYYYMMDD)를 추출합니다.
 */
export function extractChronologicalKey(rawValue) {
  const str = String(rawValue || '').trim()
  if (!str) return 0

  // 1) YYYY-MM-DD / YYYY.MM.DD / YYYY년 M월 D일
  const ymd = str.match(/(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/)
  if (ymd) {
    return Number(ymd[1]) * 10000 + Number(ymd[2]) * 100 + Number(ymd[3])
  }

  // 2) YYYY-MM / YYYY.MM / YYYY년 M월 (과제 기간의 시작일 포함)
  const ym = str.match(/(\d{4})\s*[-./년]\s*(\d{1,2})/)
  if (ym) {
    return Number(ym[1]) * 10000 + Number(ym[2]) * 100
  }

  // 3) YYYY 연도만 있는 경우
  const y = str.match(/\b(19\d{2}|20\d{2})\b/)
  if (y) {
    return Number(y[1]) * 10000
  }

  return 0
}

/**
 * 업로드 순서가 아니라 실제 날짜/연도/발표일 기준으로 정렬합니다.
 * @param {Array} items 정렬할 배열
 * @param {Function} getDateValue 항목에서 날짜/기간 문자열을 꺼내는 함수
 * @param {'desc'|'asc'} order 'desc' = 최신순(기본), 'asc' = 오래된순(시간 흐름순)
 */
export function sortItemsByDate(items, getDateValue, order = 'desc') {
  return [...items].sort((a, b) => {
    const keyA = extractChronologicalKey(getDateValue(a))
    const keyB = extractChronologicalKey(getDateValue(b))

    if (keyA !== keyB) {
      return order === 'asc' ? keyA - keyB : keyB - keyA
    }

    return String(a.title || '').localeCompare(String(b.title || ''), 'ko')
  })
}
