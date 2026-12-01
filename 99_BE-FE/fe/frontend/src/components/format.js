// 날짜 표시. 서버는 시간대 없는 로컬 시각(2026-12-01T14:51:53.37)을 준다.

function toDate(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

const pad = (n) => String(n).padStart(2, '0')

// 2025.05.12
export function formatDate(value) {
  const d = toDate(value)
  if (!d) return ''
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
}

// 2025.05.12 14:05
export function formatDateTime(value) {
  const d = toDate(value)
  if (!d) return ''
  return `${formatDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 방금 전 / 5분 전 / 3시간 전 / 2일 전 / 그 이후는 날짜
export function formatRelative(value, now = Date.now()) {
  const d = toDate(value)
  if (!d) return ''
  const sec = Math.round((now - d.getTime()) / 1000)
  if (sec < 60) return '방금 전'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min}분 전`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour}시간 전`
  const day = Math.floor(hour / 24)
  if (day < 7) return `${day}일 전`
  return formatDate(d)
}

// 에러 객체에서 사용자에게 보여 줄 한 줄을 꺼낸다. (api/client.js 의 ApiError 기준)
export function errorText(error) {
  return error?.detail || error?.serverMessage || error?.message || '알 수 없는 오류가 발생했습니다.'
}

// 작성자 이름의 첫 글자 (아바타용)
export function initial(name) {
  return name ? Array.from(name.trim())[0] ?? '?' : '?'
}
