// 테마는 <html data-theme="dark"> 하나로 바꾼다. 색은 tokens.css 가 알아서 바꾼다.
// 저장된 값이 없으면 운영체제 설정을 따른다.
const KEY = 'montage.theme'

export function getTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme) {
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark'
  else delete document.documentElement.dataset.theme
}

export function initTheme() {
  let saved = null
  try {
    saved = localStorage.getItem(KEY)
  } catch {
    // 저장소를 못 쓰면 운영체제 설정을 따른다
  }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
  applyTheme(saved ?? (prefersDark ? 'dark' : 'light'))
}

export function saveTheme(theme) {
  applyTheme(theme)
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // 저장하지 못해도 이번 화면에서는 바뀐다
  }
}
