import axios from 'axios'

// 모든 api 파일이 쓰는 axios 인스턴스. 개발 중에는 Vite 프록시가 /api 를 8080 으로 넘긴다.
// 서버 응답은 { status, message, data } 모양이다. 성공하면 data 만 돌려준다.
// 실패하면 ApiError 로 바꿔 던진다. 서버 에러의 data 는 { code, detail } 이다.

export class ApiError extends Error {
  constructor({ status, code, message, detail }) {
    super(detail || message)
    this.name = 'ApiError'
    this.status = status // HTTP 상태 코드. 서버에 닿지 못했으면 0
    this.code = code // 서버 에러 코드. 예: POST_NOT_FOUND
    this.serverMessage = message // 서버가 준 사용자용 문구
    this.detail = detail // 구체적인 이유. 예: "제목은 1자 이상 200자 이하로 입력해주세요."
  }
}

const client = axios.create({
  baseURL: '/api',
  // 요약·퀴즈 생성은 AI 를 거쳐 20초 가까이 걸릴 수 있다.
  timeout: 60_000,
})

client.interceptors.response.use(
  (response) => response.data?.data ?? null, // 204 는 본문이 없다
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)

    const body = error.response?.data
    if (body && typeof body === 'object') {
      return Promise.reject(
        new ApiError({
          status: error.response.status,
          code: body.data?.code,
          message: body.message,
          detail: body.data?.detail,
        }),
      )
    }

    const timedOut = error.code === 'ECONNABORTED'
    return Promise.reject(
      new ApiError({
        status: error.response?.status ?? 0,
        code: timedOut ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: timedOut
          ? '응답이 너무 늦습니다. 잠시 후 다시 시도해 주세요.'
          : '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      }),
    )
  },
)

// 이름 없는 문자열 본문(채점, 댓글 수정)을 보낼 때 쓴다.
// JSON 으로 보내면 서버가 따옴표까지 값으로 받는다.
export const textBody = { headers: { 'Content-Type': 'text/plain;charset=UTF-8' } }

export const isCanceled = (error) => axios.isCancel(error)

export default client
