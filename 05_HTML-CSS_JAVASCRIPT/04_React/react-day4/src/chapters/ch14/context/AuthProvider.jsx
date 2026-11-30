import { useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'

/**
 * 통로에 실제 값을 넣기
 */
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  /**
   * AuthProvider가 다시 그려질 때 마다 주소가 달라지지 않게 하기 위해
   * -> user가 바뀌었을 때만 새 객체를 만들도록 useMemo
   */
  const value = useMemo(
    () => ({
      user,
      login: (name) => setUser({ name }),
      logout: () => setUser(null),
    }),
    [user],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
