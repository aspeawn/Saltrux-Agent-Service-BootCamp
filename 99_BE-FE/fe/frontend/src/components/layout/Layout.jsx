import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth/context'
import { initial } from '../format'
import Icon from '../Icon'
import { getTheme, saveTheme } from '../theme'
import Button from '../ui/Button'
import styles from './Layout.module.css'

const menus = [
  { to: '/', label: '홈', end: true },
  { to: '/posts', label: '게시글 목록' },
  { to: '/summaries', label: '요약 노트' },
  { to: '/quizzes', label: '요약 및 퀴즈 모음' },
]

function ThemeButton() {
  const [theme, setTheme] = useState(getTheme)
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      className={styles.iconButton}
      onClick={() => {
        saveTheme(next)
        setTheme(next)
      }}
      aria-label={next === 'dark' ? '어두운 테마로 바꾸기' : '밝은 테마로 바꾸기'}
      title={next === 'dark' ? '어두운 테마' : '밝은 테마'}
    >
      <Icon name={theme === 'dark' ? 'moon' : 'sun'} />
    </button>
  )
}

function UserArea() {
  const { member, signOut } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  if (!member) {
    const from = location.pathname + location.search
    return (
      <Button size="sm" variant="primary" to="/login" state={{ from }}>
        로그인
      </Button>
    )
  }
  return (
    <div className={styles.user}>
      <span className={`${styles.avatar} label1 label1-bold`} aria-hidden>
        {initial(member.nickname)}
      </span>
      <span className={styles.userText}>
        <span className={`${styles.nickname} label2 label2-bold`}>{member.nickname}</span>
        <span className={`${styles.email} caption2`}>{member.email}</span>
      </span>
      <button
        type="button"
        className={styles.iconButton}
        onClick={() => {
          signOut()
          navigate('/')
        }}
        aria-label="로그아웃"
        title="로그아웃"
      >
        <Icon name="logout" size={18} />
      </button>
    </div>
  )
}

function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link to="/" className={styles.logo} aria-label="Montage 복습노트 플랫폼 홈">
          <span className={styles.logoMark}>
            <Icon name="book" size={20} />
          </span>
          <span className={styles.logoText}>
            <span className="headline2 headline2-bold">Montage</span>
            <span className={`${styles.logoSub} caption2`}>복습노트 플랫폼</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="주 메뉴">
          {menus.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''} label1 ${isActive ? 'label1-bold' : 'label1-medium'}`}
            >
              {m.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          <ThemeButton />
          <UserArea />
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrand}>
          <span className={`${styles.footerLogo} headline2 headline2-bold`}>
            <span className={styles.logoMark}>
              <Icon name="book" size={18} />
            </span>
            Montage 복습노트
          </span>
          <p className={`${styles.footerDesc} label1-reading`}>
            망각 곡선을 극복하는 복습 아카이브 플랫폼. 쌓인 학습 노트를 바탕으로 핵심 요약과 맞춤형 퀴즈를 만듭니다.
          </p>
        </div>
        <p className={`${styles.copyright} caption1`}>© Montage Review Note. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default function Layout() {
  return (
    <div className={styles.app}>
      <a href="#main" className={styles.skip}>
        본문으로 건너뛰기
      </a>
      <Header />
      {/* tabIndex -1: "본문으로 건너뛰기" 후 포커스가 실제로 본문으로 옮겨지게 한다 */}
      <main id="main" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
