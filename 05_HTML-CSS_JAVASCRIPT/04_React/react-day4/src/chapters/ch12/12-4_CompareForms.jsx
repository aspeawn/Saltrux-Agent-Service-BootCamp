import { useActionState, useState } from 'react'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function ControlledForm() {
  const [nickname, setNickname] = useState('')
  const [saved, setSaved] = useState('')
  const tooLong = nickname.length > 10

  function handleSubmit(e) {
    e.preventDefault()
    setSaved(nickname)
    setNickname('')
  }

  return (
    <form className="box stack" style={{ flex: 1, minWidth: 260 }} onSubmit={handleSubmit}>
      <h3>① 제어 컴포넌트</h3>
      <input className="input" placeholder="닉네임 (10자 이하)" value={nickname} onChange={(e) => setNickname(e.target.value)} />
      <p className={tooLong ? 'bad' : 'hint'}>{nickname.length} / 10 {tooLong && '— 너무 길어요'}</p>
      <div>
        <button className="btn primary" disabled={nickname === '' || tooLong}>
          저장
        </button>
      </div>
      {saved && <p className="good">저장됨: {saved}</p>}
      <p className="hint">입력하는 동안 글자 수 · 버튼 잠금이 바로 바뀐다</p>
    </form>
  )
}

function ActionForm() {
  async function save(prevState, formData) {
    await wait(800)
    return { saved: formData.get('nickname') }
  }
  const [state, formAction, isPending] = useActionState(save, { saved: '' })

  return (
    <form className="box stack" style={{ flex: 1, minWidth: 260 }} action={formAction}>
      <h3>② form Actions</h3>
      <input className="input" name="nickname" placeholder="닉네임" />
      <p className="hint">입력하는 동안에는 값을 모른다 (글자 수를 못 보여 준다)</p>
      <div>
        <button className="btn primary" disabled={isPending}>
          {isPending ? '저장 중…' : '저장'}
        </button>
      </div>
      {state.saved && <p className="good">저장됨: {state.saved}</p>}
      <p className="hint">저장하면 입력칸이 자동으로 비워진다</p>
    </form>
  )
}

function MixedForm() {
  const [nickname, setNickname] = useState('')    // 제어 컴포넌트
  const [saved, setSaved] = useState(null)

  function save(formData) {
    setSaved({ nickname, intro: formData.get('intro') })  // form action
  }

  /**
   * form actions의 자동초기화가 따로 만들어놓은 제어컴포넌트의 상태값을 초기화 시키지는 않는다.
   */

  return (
    <form className="box stack" style={{ flex: 1, minWidth: 260 }} action={save}>
      <h3>③ 섞으면</h3>
      <input className="input" placeholder="닉네임 (제어 컴포넌트)" value={nickname} onChange={(e) => setNickname(e.target.value)} />
      <input className="input" name="intro" placeholder="한 줄 소개 (name만)" />
      <div>
        <button className="btn primary">저장</button>
      </div>
      {saved && (
        <p className="good">
          저장됨: {saved.nickname} / {saved.intro}
        </p>
      )}
      <p className="hint">저장 후 한 줄 소개만 비워지고, 닉네임은 그대로 남는다</p>
    </form>
  )
}

export default function CompareForms() {
  return (
    <div className="stack">
      <div className="row" style={{ alignItems: 'stretch' }}>
        <ControlledForm />
        <ActionForm />
        <MixedForm />
      </div>

      <table className="table">
        <thead>
          <tr>
            <th style={{ width: 140 }} />
            <th>제어 컴포넌트</th>
            <th>form Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>고르는 기준</th>
            <td>입력 도중에 값이 필요할 때 (실시간 검사, 글자 수, 다른 칸과 연동)</td>
            <td>제출할 때만 값이 필요할 때</td>
          </tr>
          <tr>
            <th>값 꺼내기</th>
            <td>state (value + onChange)</td>
            <td>formData.get(&apos;name&apos;)</td>
          </tr>
          <tr>
            <th>새로고침 막기</th>
            <td>e.preventDefault() 직접</td>
            <td>React가 알아서</td>
          </tr>
          <tr>
            <th>저장 중 표시</th>
            <td>isSaving state를 직접 만든다</td>
            <td>useActionState의 isPending</td>
          </tr>
          <tr>
            <th>제출 후 비우기</th>
            <td>setState(&apos;&apos;) 직접</td>
            <td>자동 (state로 묶지 않은 칸만)</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
