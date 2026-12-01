import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// { member, signIn(member), signOut() }. member 는 로그인 응답의 { id, email, nickname } 이다.
export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth 는 AuthProvider 안에서만 쓸 수 있습니다.')
  return value
}
