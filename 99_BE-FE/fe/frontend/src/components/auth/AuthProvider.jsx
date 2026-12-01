import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './context'

// 서버에 세션·토큰이 없어서, 로그인 응답의 회원 정보를 브라우저에 기억해 두는 것이 "로그인"이다.
const KEY = 'montage.member'

function readSaved() {
  try {
    const raw = localStorage.getItem(KEY)
    const member = raw ? JSON.parse(raw) : null
    return member && member.id != null ? member : null
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const [member, setMember] = useState(readSaved)

  const signIn = useCallback((data) => {
    const next = { id: data.id, email: data.email, nickname: data.nickname }
    setMember(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // 저장하지 못해도 이번 화면에서는 로그인 상태다
    }
  }, [])

  const signOut = useCallback(() => {
    setMember(null)
    try {
      localStorage.removeItem(KEY)
    } catch {
      // 무시
    }
  }, [])

  const value = useMemo(() => ({ member, signIn, signOut }), [member, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
