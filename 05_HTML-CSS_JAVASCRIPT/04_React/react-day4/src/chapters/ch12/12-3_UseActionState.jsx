import { useActionState, useState } from 'react'
import axios from 'axios'

/**
 * useActionState : form에 저장 중인지, 결과가 무엇인지 확인하고 싶을 때 사용함
 * 
 * consdt [state, formAction, isPending] = useActionState(액션함수, 처음 state)
 * 
 * state : 액션 함수가 return한 값 (오류메시지 /결과)
 * formAction : form action = {formAction}에 넘길 함수 (기존의 액션함수대신 이걸 사용)
 * isPending : 액션이 실행중일 때 true
 */

const BASE_URL = 'https://jsonplaceholder.typicode.com'

const initialState = { error: null, message: null, values: { title: '', body: '' } }

export default function UseActionStateExample() {
  const [slow, setSlow] = useState(true)
  
  // 기존 사용하던 action함수
  async function savePost(prevState, formData) {
    const values = { title: formData.get('title').trim(), body: formData.get('body').trim() }

    if (!values.title || !values.body) {
      return { ...prevState, error: '제목과 내용을 모두 입력하세요', message: null, values }
    }

    try {
      if (slow) await new Promise((resolve) => setTimeout(resolve, 1500))
      const response = await axios.post(`${BASE_URL}/posts`, { ...values, userId: 1 })
      return {
        error: null,
        message: `✅ 저장됨 — 상태 코드 ${response.status}, id ${response.data.id}`,
        values: { title: '', body: '' },
      }
    } catch (err) {

      // form-action을 사용하면 입력칸이 비워지므로
      // 실패했을 때 다시 상태값을 사용자가 입력했던 값으로 채워주는 역할
      return { ...prevState, error: `저장에 실패했어요 (${err.message})`, message: null, values }
    }
  }

  // useStateAction
  const [state, formAction, isPending] = useActionState(savePost, initialState)

  return (
    <div className="stack">
      <label className="row">
        <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
        느린 인터넷 흉내 (1.5초)
      </label>

      <form className="box stack" action={formAction}>
        <input className="input" name="title" placeholder="제목" defaultValue={state.values.title} />
        <textarea className="input" name="body" rows={3} placeholder="내용" defaultValue={state.values.body} />
        <div className="row">
          <button className="btn primary" disabled={isPending}>
            {isPending ? '저장 중…' : '저장'}
          </button>
          <span className="hint">isPending: {String(isPending)}</span>
        </div>
        {state.error && <p className="bad">❌ {state.error}</p>}
        {state.message && <p className="good">{state.message}</p>}
      </form>

      <div className="note">
        <h3>👉 확인해 보세요</h3>
        <ul>
          <li>[저장]을 누르면 1.5초 동안 버튼이 "저장 중…"으로 잠긴다 → 여러 번 눌러도 요청은 한 번만</li>
          <li>제목만 쓰고 저장 → 오류 메시지가 나오고, 쓴 제목은 그대로 남아 있다 (values → defaultValue)</li>
          <li>F12 Network 탭 → POST posts (201). JSONPlaceholder는 가짜 서버라 실제로 저장되지는 않는다</li>
        </ul>
      </div>
    </div>
  )
}
