// 🎯 미션 14-1. 로그인 정보를 Context로 — AuthProvider와 useAuth 만들기
// 📘 문법 + 🧩 패턴 — createContext, Provider, useContext를 감싼 Custom Hook
//
// 상황: user · onLogin · onLogout 을 Page를 거쳐 LoginForm · PostItem까지 props로 내려보내고 있다.
//       Page는 쓰지도 않으면서 넘기기만 한다 (props drilling)
// 목표: AuthContext · AuthProvider · useAuth 를 만들고, props 없이 필요한 곳에서 꺼내 쓰게 한다
//
// 순서 (실제 프로젝트라면 AuthContext.js / AuthProvider.jsx 두 파일로 나눈다. 미션은 이 파일 하나에)
//   1. Context 만들기: 기본값은 null (import에 createContext 추가)
//   2. useAuth 만들기: Context에서 값을 꺼내고, 값이 null이면 'AuthProvider 안쪽에서만 쓸 수 있다'는 에러를 던진다
//   3. AuthProvider 컴포넌트 만들기
//        - 지금 Mission에 있는 user state와 login · logout 함수를 이쪽으로 옮긴다
//        - { user, login, logout } 을 value로 내려보내고, children을 감싼다
//        - (도전) value를 useMemo로 감싼다 → user가 바뀔 때만 새 객체
//   4. Mission은 state 없이 <AuthProvider>로 Header와 Page를 감싸기만 한다
//   5. Header · LoginForm · PostItem 은 props 대신 useAuth()로 꺼낸다. Page에서는 props를 모두 지운다
//   6. (확인) AuthProvider 바깥에서 useAuth를 불러 보면 2번의 에러가 나는지 본다
//
// ✅ 확인: 로그인하면 Header에 이름 · 삭제 버튼이 나오고, 로그아웃하면 사라진다. Page에는 props가 하나도 없다
// 📖 막히면: 14-1 예제 (context/AuthContext.js, context/AuthProvider.jsx)
import { useState } from 'react'

// TODO 1. Context

// TODO 2. useAuth

// TODO 3. AuthProvider

function Header({ user, onLogout }) {
  return (
    <header>
      <b>📝 React Blog</b>{' '}
      {user ? (
        <>
          👤 {user.name}님 <button onClick={onLogout}>로그아웃</button>
        </>
      ) : (
        <small>로그인 안 함</small>
      )}
    </header>
  )
}

function LoginForm({ user, onLogin }) {
  const [name, setName] = useState('')
  if (user) return null
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (name.trim()) onLogin(name.trim())
      }}
    >
      <input placeholder="이름" value={name} onChange={(e) => setName(e.target.value)} /> <button>로그인</button>
    </form>
  )
}

function PostItem({ user }) {
  return (
    <article>
      #1 첫 번째 글 {user && <button>삭제</button>}
    </article>
  )
}

// Page는 user를 쓰지 않는데 받아서 넘기기만 한다
function Page({ user, onLogin }) {
  return (
    <section>
      <LoginForm user={user} onLogin={onLogin} />
      <PostItem user={user} />
    </section>
  )
}

export default function Mission() {
  const [user, setUser] = useState(null)
  const login = (name) => setUser({ name })
  const logout = () => setUser(null)

  return (
    <div>
      <Header user={user} onLogout={logout} />
      <Page user={user} onLogin={login} />
    </div>
  )
}
