import { useState } from 'react'
import ErrorBoundary from '../../components/ErrorBoundary'
import AuthProvider from './context/AuthProvider'
import { useAuth } from './context/AuthContext'

function Header() {
  // useAuth : 값을 전달하는 통로
  const { user, logout } = useAuth()
  return (
    <div className="box row" style={{ justifyContent: 'space-between' }}>
      <b>📝 React Blog</b>
      {user ? (
        <span className="row">
          👤 {user.name}님
          <button className="btn" onClick={logout}>
            로그아웃
          </button>
        </span>
      ) : (
        <span className="hint">로그인 안 함</span>
      )}
    </div>
  )
}

function Page() {
  return (
    <div className="box stack" style={{ borderStyle: 'dashed' }}>
      <b>Page</b> <span className="hint">user를 받지도 넘기지도 않는다</span>
      <LoginBox />
      <PostItem />
    </div>
  )
}

function LoginBox() {
  const { user, login } = useAuth()
  const [name, setName] = useState('')

  if (user) return null
  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault()
        if (name.trim()) login(name.trim())
      }}
    >
      <input className="input" placeholder="이름" value={name} onChange={(e) => setName(e.target.value)} />
      <button className="btn primary">로그인</button>
    </form>
  )
}

function PostItem() {
  const { user } = useAuth()
  // -> 게시글 페이지에 갔을 때, 자신이 작성한 글인 경우에만 수정, 삭제버튼이 보이게 구현
  return (
    <div className="box row" style={{ justifyContent: 'space-between' }}>
      <span>#1 첫 번째 글</span>
      {user && <button className="btn">삭제</button>}
    </div>
  )
}

function OutsideUser() {
  const { user } = useAuth()
  return <p>{user?.name}</p>
}

export default function AuthContextExample() {
  const [showOutside, setShowOutside] = useState(false)

  return (
    <div className="stack">
      <AuthProvider>
        <Header />
        <Page />
      </AuthProvider>

      <div className="box stack">
        <div className="row">
          <button className="btn" onClick={() => setShowOutside(!showOutside)}>
            {showOutside ? '숨기기' : 'AuthProvider 바깥에서 useAuth() 불러 보기'}
          </button>
        </div>
        {showOutside && (
          <ErrorBoundary>
            <OutsideUser />
          </ErrorBoundary>
        )}
      </div>

      <div className="note">
        <h3>👉 확인해 보세요</h3>
        <ul>
          <li>로그인하면 Header에 이름이 뜨고 삭제 버튼이 생긴다. Page는 user를 받지 않았는데도</li>
          <li>로그아웃하면 삭제 버튼이 사라진다</li>
          <li>바깥에서 불러 보기 → useAuth가 만든 에러 메시지가 바로 보인다. 어디서 잘못 썼는지 바로 알 수 있다</li>
          <li>코드 보기 탭: context/AuthContext.js 와 context/AuthProvider.jsx 가 나뉘어 있다</li>
        </ul>
      </div>
    </div>
  )
}
