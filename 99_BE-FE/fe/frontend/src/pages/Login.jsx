import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { login } from '../api/auth'
import { useAuth } from '../components/auth/context'
import { errorText } from '../components/format'
import { Page } from '../components/layout/Page'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { TextField } from '../components/ui/Field'
import styles from './AuthForm.module.css'

export default function Login() {
  const { member, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (member && !submitting) return <Navigate to={from} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim() || !password) {
      setError('이메일과 비밀번호를 입력해 주세요.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const data = await login({ email: email.trim(), password })
      signIn(data)
      navigate(from, { replace: true })
    } catch (err) {
      setError(errorText(err))
      setSubmitting(false)
    }
  }

  return (
    <Page width="form">
      <Card as="section" padding="lg" className={styles.card}>
        <div className={styles.head}>
          <h1 className="title3 title3-bold">로그인</h1>
          <p className={`${styles.sub} body2`}>복습 노트를 쓰고 댓글을 남기려면 로그인하세요.</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Alert>{error}</Alert>
          <TextField
            label="이메일"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            size="lg"
            required
            autoFocus
          />
          <TextField
            label="비밀번호"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            size="lg"
            required
          />
          <Button type="submit" variant="primary" size="lg" loading={submitting} className={styles.submit}>
            로그인
          </Button>
        </form>

        <p className={`${styles.switch} body2`}>
          아직 회원이 아니신가요?{' '}
          <Link to="/signup" state={{ from }} className={styles.link}>
            회원가입
          </Link>
        </p>
      </Card>
    </Page>
  )
}
