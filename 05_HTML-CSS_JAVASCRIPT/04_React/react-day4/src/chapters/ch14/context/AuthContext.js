import { createContext, useContext } from 'react'
/**
 * useContext : Props 전달할 통로
 */
export const AuthContext = createContext(null)

// 꺼내기
// useAuth로 감싸놓음
// -> Provider를 이용해서 user를 꺼내는데 없을 떄 -> 예상치 못한 곳에서 예외가 발생할 수 있음
export function useAuth() {
  const context = useContext(AuthContext)

  // context에 user가 없으면 예외를 발생시켜주기
  if (context === null) {
    throw new Error('useAuth 는 AuthProvider 안쪽에서만 쓸 수 있다.')
  }
  return context
}
