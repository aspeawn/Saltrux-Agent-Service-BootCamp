import client from './client'

// 회원가입. 성공하면 { id, email, nickname, joinedAt, withdrawnAt }
export function signup({ email, nickname, password }) {
  return client.post('/members', { email, nickname, password })
}

// 로그인. 서버는 세션·토큰 없이 회원 정보만 돌려준다.
export function login({ email, password }) {
  return client.post('/auth/login', { email, password })
}
