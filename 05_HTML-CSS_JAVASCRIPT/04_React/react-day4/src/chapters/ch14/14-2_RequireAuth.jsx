import { useState } from 'react'
import { MemoryRouter, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router'
import AuthProvider from './context/AuthProvider'
import { useAuth } from './context/AuthContext'

/**
 * MemoryRouter
 * <-> BrowserRouter
 */

// 로그인하지 않는 사람을 특정 주소에서 돌려보내는 컴포넌트
function RequireAuth({ children }) {
  const { user } = useAuth();

  // Navigate to 태그 : useNavigate의 컴포넌ㄴ트 버전 -> 화면에 그려지는 수간 주소로 이동
  // replace : 방문기록을 바꿔치기 하는것 -> 뒤로가기를 해도 /write로 이동하지 않음
  if (!user) return <Navigate to="/login" replace/>
  // 로그인을 안했으면 로그인 화면으로 이동
  return children // 했으면 원래페이지
}

function HomePage() {
  return <p>🏠 홈 — 누구나 볼 수 있다</p>
}

function WritePage() {
  const { user } = useAuth()
  return <p className="good">✍️ 글쓰기 화면 — {user.name}님만 볼 수 있다</p>
}

function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')

  if (user) return <p>이미 로그인했어요 ({user.name})</p>

  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault()
        if (!name.trim()) return
        login(name.trim())
        navigate('/write')
      }}
    >
      🔑
      <input className="input" placeholder="이름" value={name} onChange={(e) => setName(e.target.value)} />
      <button className="btn primary">로그인</button>
    </form>
  )
}

function Shell() {
  const { user, login, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div className="stack">
      <div className="box row" style={{ justifyContent: 'space-between' }}>
        <nav className="row">
          <NavLink to="/" className="btn">
            홈
          </NavLink>
          <NavLink to="/write" className="btn">
            글쓰기
          </NavLink>
          <NavLink to="/login" className="btn">
            로그인
          </NavLink>
        </nav>
        <span className="row">
          {user ? `👤 ${user.name}` : '로그인 안 함'}
          {user && (
            <button className="btn" onClick={logout}>
              로그아웃
            </button>
          )}
        </span>
      </div>

      <p className="hint">
        현재 주소: <code>{location.pathname}</code>
      </p>

      <div className="box" style={{ minHeight: 70 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/write"
            element={
              <RequireAuth>
                <WritePage />
              </RequireAuth>
            }
          />
        </Routes>
      </div>

      <div className="box stack">
        <b>🛠 개발자 도구로 state를 고친 것처럼 해 보기</b>
        <div>
          <button
            className="btn"
            onClick={() => {
              login('아무나')
              navigate('/write')
            }}
          >
            user state를 강제로 채우고 /write 열기
          </button>
        </div>
        <p className="hint">
          막아 둔 화면이 그대로 열린다 → 화면 보호는 보안이 아니다. 진짜 데이터(글 저장 · 삭제)는 서버가 요청마다 검사해야 한다
        </p>
      </div>
    </div>
  )
}

export default function RequireAuthExample() {
  return (
    <AuthProvider>
      <MemoryRouter initialEntries={['/']}>
        <Shell />
      </MemoryRouter>
    </AuthProvider>
  )
}
