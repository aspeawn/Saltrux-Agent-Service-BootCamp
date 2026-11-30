// 🎯 미션 14-2. 로그인한 사람만 마이페이지에 — RequireAuth 만들기
// 🧩 패턴 — <Navigate>로 돌려보내는 컴포넌트로 Route 감싸기
//
// 상황: 로그인하지 않아도 [마이페이지]가 열리고, user가 없어서 "undefined님"이 보인다
// 목표: 로그인하지 않은 사람은 /mypage 대신 /login 으로 보낸다
//   (로그인 기능 · AuthProvider · useAuth는 준비되어 있다. 아래 "준비된 코드"는 고치지 않아도 된다)
//
// 순서
//   1. RequireAuth 컴포넌트를 만든다 (children을 받는다)
//        - useAuth()로 user를 꺼낸다
//        - user가 없으면 /login 으로 보내는 <Navigate> 를 return (방문 기록은 바꿔치기 — replace)
//        - user가 있으면 children을 그대로 return
//      (import에 Navigate 추가)
//   2. /mypage Route의 element를 RequireAuth로 감싼다
//   3. 로그아웃 상태에서 [마이페이지]를 누르면 → 현재 주소가 /login 으로 바뀌는지 확인한다
//   4. (도전) 로그인한 뒤 "원래 가려던 페이지"로 돌아가게 한다
//        - RequireAuth: Navigate에 state로 지금 위치(useLocation)를 담아 보낸다
//        - LoginPage: 로그인한 뒤 그 state에 담긴 주소로 navigate (없으면 '/')
//
// ✅ 확인: 로그아웃 상태 → [마이페이지] → 로그인 화면 / 로그인 후 [마이페이지] → 이름이 보인다
// ⚠️ 이것은 화면을 감추는 것일 뿐 보안이 아니다 — 진짜 막는 것은 서버다
// 📖 막히면: 14-2 예제
import { createContext, useContext, useMemo, useState } from 'react'
import { Link, MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router'

// ── 준비된 코드: 로그인 Context ─────────────────────
const AuthContext = createContext(null)
function useAuth() {
  const context = useContext(AuthContext)
  if (context === null) throw new Error('useAuth 는 AuthProvider 안쪽에서만 쓸 수 있다.')
  return context
}
function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const value = useMemo(() => ({ user, login: (name) => setUser({ name }), logout: () => setUser(null) }), [user])
  return <AuthContext value={value}>{children}</AuthContext>
}
// ────────────────────────────────────────────────────

// TODO 1. RequireAuth

function HomePage() {
  return <p>🏠 홈</p>
}

function MyPage() {
  const { user } = useAuth()
  return <p>🙋 {user?.name}님의 마이페이지</p>
}

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return
    login(name.trim())
    navigate('/') // TODO 4. (도전) 원래 가려던 페이지로
  }

  return (
    <form onSubmit={handleSubmit}>
      🔑 <input placeholder="이름" value={name} onChange={(e) => setName(e.target.value)} /> <button>로그인</button>
    </form>
  )
}

function Shell() {
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <div>
      <nav>
        <Link to="/">홈</Link> · <Link to="/mypage">마이페이지</Link> · <Link to="/login">로그인</Link>{' '}
        {user && <button onClick={logout}>로그아웃 ({user.name})</button>}
      </nav>
      <p>
        <small>현재 주소: {location.pathname}</small>
      </p>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        {/* TODO 2 */}
        <Route path="/mypage" element={<MyPage />} />
      </Routes>
    </div>
  )
}

export default function Mission() {
  return (
    <AuthProvider>
      <MemoryRouter>
        <Shell />
      </MemoryRouter>
    </AuthProvider>
  )
}
