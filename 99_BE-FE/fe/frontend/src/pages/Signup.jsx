import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { signup } from '../api/auth'
import { useAuth } from '../components/auth/context'
import { errorText } from '../components/format'
import { Page } from '../components/layout/Page'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { TextField } from '../components/ui/Field'
import styles from './AuthForm.module.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate({ email, nickname, password, confirm }) {
  const errors = {}
  if (!EMAIL.test(email.trim())) errors.email = '이메일 형식을 확인해 주세요.'
  if (!nickname.trim()) errors.nickname = '닉네임을 입력해 주세요.'
  if (!password) errors.password = '비밀번호를 입력해 주세요.'
  // 서버는 비밀번호를 UTF-8 72바이트까지만 받는다.
  else if (new TextEncoder().encode(password).length > 72) errors.password = '비밀번호가 너무 깁니다.'
  if (confirm !== password) errors.confirm = '비밀번호가 서로 다릅니다.'
  return errors
}

export default function Signup() {
  const { member, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [form, setForm] = useState({ email: '', nickname: '', password: '', confirm: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (member && !submitting) return <Navigate to={from} replace />

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = validate(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length) return

    setSubmitting(true)
    setError('')
    try {
      const data = await signup({ email: form.email.trim(), nickname: form.nickname.trim(), password: form.password })
      signIn(data) // 가입 응답이 로그인 응답과 같은 회원 정보라서 바로 로그인 상태로 둔다
      navigate(from, { replace: true })
    } catch (err) {
      if (err?.code === 'MEMBER_EMAIL_DUPLICATE') setFieldErrors({ email: errorText(err) })
      else setError(errorText(err))
      setSubmitting(false)
    }
  }

  return (
    <Page width="form">
      <Card as="section" padding="lg" className={styles.card}>
        <div className={styles.head}>
          <h1 className="title3 title3-bold">회원가입</h1>
          <p className={`${styles.sub} body2`}>가입하면 바로 로그인됩니다.</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Alert>{error}</Alert>
          <TextField
            label="이메일"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            error={fieldErrors.email}
            placeholder="name@example.com"
            size="lg"
            required
            autoFocus
          />
          <TextField
            label="닉네임"
            autoComplete="nickname"
            value={form.nickname}
            onChange={update('nickname')}
            error={fieldErrors.nickname}
            size="lg"
            required
          />
          <TextField
            label="비밀번호"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={update('password')}
            error={fieldErrors.password}
            size="lg"
            required
          />
          <TextField
            label="비밀번호 확인"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={update('confirm')}
            error={fieldErrors.confirm}
            size="lg"
            required
          />
          <Button type="submit" variant="primary" size="lg" loading={submitting} className={styles.submit}>
            가입하기
          </Button>
        </form>

        <p className={`${styles.switch} body2`}>
          이미 회원이신가요?{' '}
          <Link to="/login" state={{ from }} className={styles.link}>
            로그인
          </Link>
        </p>
      </Card>
    </Page>
  )
}
