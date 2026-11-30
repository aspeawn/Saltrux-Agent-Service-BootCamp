import { useState } from 'react'


/**
 * react 19 + <form action = (함수), Form Data
 * 
 * 제어 컴포넌트와 다른점
 * - 제출하는 순간에 입력칸의 값을 Formdata로 한번에 받는다.
 * - e.preventDefault()를 안써도됨 -> React가 알아서 막아줌
 * - 제출이 끝나면 입력 칸이 자동으로 비워짐
 */

export default function FormActions() {
  const [result, setResult] = useState(null)

  /**
   * formData  : 기존의 이벤트 객체와 같은 역할
   * name 속성에 적혀져 있는 내용으로 꺼내올 수 있음 (formData.get('[name속성이름]'))
   */

  // action 함수
  function submit(formData) {
    setResult({
      title: formData.get('title'),
      body: formData.get('body'),
      category: formData.get('category'),
      author: formData.get('author'),
      all: Object.fromEntries(formData),
    })
  }

  return (
    <div className="stack">
      <form className="box stack" action={submit}>
        <input className="input" name="title" placeholder='제목 (name="title")' />
        <textarea className="input" name="body" rows={3} placeholder='내용 (name="body")' />
        <select className="input" name="category" defaultValue="일상">
          <option>일상</option>
          <option>공부</option>
          <option>여행</option>
        </select>
        <input className="input" placeholder="작성자 (name 없음!)" />
        <div>
          <button className="btn primary">저장</button>
        </div>
      </form>

      {result && (
        <div className="box">
          <h3>action 함수가 받은 값</h3>
          <table className="table">
            <tbody>
              <tr>
                <th style={{ width: 240 }}>formData.get(&apos;title&apos;)</th>
                <td>{JSON.stringify(result.title)}</td>
              </tr>
              <tr>
                <th>formData.get(&apos;body&apos;)</th>
                <td>{JSON.stringify(result.body)}</td>
              </tr>
              <tr>
                <th>formData.get(&apos;category&apos;)</th>
                <td>{JSON.stringify(result.category)}</td>
              </tr>
              <tr>
                <th>formData.get(&apos;author&apos;)</th>
                <td className="bad">{JSON.stringify(result.author)} ← name이 없어서 못 찾음</td>
              </tr>
              <tr>
                <th>Object.fromEntries(formData)</th>
                <td>
                  <code>{JSON.stringify(result.all)}</code>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="note">
        <h3>👉 확인해 보세요</h3>
        <ul>
          <li>[저장]을 누르면 입력칸이 자동으로 비워진다 — 제어 컴포넌트에서는 직접 setState('')로 비워야 했다</li>
          <li>새로고침이 일어나지 않는다 — preventDefault를 쓰지 않았는데도</li>
          <li>작성자 칸에 뭘 써도 null — name 속성이 없으면 FormData에 들어가지 않는다</li>
        </ul>
      </div>
    </div>
  )
}
