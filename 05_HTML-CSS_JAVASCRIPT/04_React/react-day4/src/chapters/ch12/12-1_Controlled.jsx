import { useState } from 'react'

export default function Controlled() {
  const [email, setEmail] = useState('')
  const [preventReload, setPreventReload] = useState(true)
  const [submitCount, setSubmitCount] = useState(0)

  const hasAt = email.includes('@')

  function handleSubmit(e) {
    if (preventReload) e.preventDefault()
    setSubmitCount(submitCount + 1)
  }

  return (
    <div className="stack">
      <div className="box stack">
        <h3>① 입력 도중에 검사하기</h3>
        <input className="input" placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} />
        <p className={email === '' || hasAt ? 'hint' : 'bad'}>
          {email === '' ? '입력해 보세요' : hasAt ? '✅ 형식 OK' : '⚠️ @ 가 없어요'} · {email.length}자
        </p>
      </div>

      <div className="box stack">
        <h3>② value만 있고 onChange가 없으면</h3>
        <div className="row">
          <input className="input" value="여기에 입력해 보세요" />
          <span className="bad">← 입력이 안 된다 (콘솔에 경고)</span>
        </div>
        <div className="row">
          {/* readOnly로 사용자의 입력을 막을 수 있음 */}
          <input className="input" value="읽기 전용" readOnly />
          <span className="good">← 일부러 막을 거면 readOnly</span>
        </div>
      </div>

      <div className="box stack">
        <h3>③ preventDefault · ④ 버튼 type</h3>
        <label className="row">
          <input type="checkbox" checked={preventReload} onChange={(e) => setPreventReload(e.target.checked)} />
          onSubmit에서 e.preventDefault() 부르기
        </label>
        <form className="row" onSubmit={handleSubmit}>
          <input className="input" placeholder="아무거나" />
          <button className="btn primary">제출</button>
          <button className="btn">type 없는 버튼</button>
          <button type="button" className="btn">
            type=&quot;button&quot;
          </button>
        </form>
        <p>
          제출된 횟수: <b>{submitCount}</b>
        </p>
        <p className="hint">
          체크를 끄고 [제출] → 페이지가 새로 뜨면서 숫자가 0으로. [type 없는 버튼]도 제출로 세어진다. type=&quot;button&quot;만 아무 일도 안 한다
        </p>
      </div>
    </div>
  )
}
