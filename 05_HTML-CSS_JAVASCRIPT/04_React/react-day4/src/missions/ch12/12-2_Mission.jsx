// 🎯 미션 12-2. 🐞 값이 null로 들어오는 폼 — form Actions
// 📘 문법 — <form action={함수}>, formData.get, name 속성
//
// 상황: AI가 만든 피드백 폼. [보내기]를 누르면 아래에 받은 값이 나오는데,
//       내용은 잘 들어오는데 이메일과 별점이 null 이다!
//
// 순서
//   1. 세 칸을 모두 채우고 [보내기]를 눌러 본다 → 어떤 값이 null인가?
//   2. 원인을 찾는다: formData.get('○○') 은 무엇을 기준으로 값을 찾을까? (🐞 표시가 있는 두 칸)
//      - 한 칸은 그 기준이 아예 없다
//      - 한 칸은 기준이 있는데, submit 함수에서 꺼내는 이름과 다르다
//   3. 두 칸을 고친다 (submit 함수는 그대로 두고 입력칸 쪽을 고쳐 보자)
//   4. (도전) submit 안에서 Object.fromEntries(formData) 를 console.log 해서 한 번에 확인해 본다
//
// ✅ 확인: 이메일 · 별점 · 내용이 모두 제대로 나오고, 보낸 뒤 입력칸이 자동으로 비워진다
// 📖 막히면: 12-2 예제
import { useState } from 'react'

export default function Mission() {
  const [sent, setSent] = useState(null)

  function submit(formData) {
    setSent({
      email: formData.get('email'),
      rating: formData.get('rating'),
      message: formData.get('message'),
    })
  }

  return (
    <div>
      <h3>📮 피드백 보내기</h3>
      <form action={submit}>
        <p>
          {/* 🐞 */}
          <input name="email" placeholder="이메일" />
        </p>
        <p>
          {/* 🐞 */}
          <select name="rating" defaultValue="5">
            <option value="5">⭐⭐⭐⭐⭐</option>
            <option value="4">⭐⭐⭐⭐</option>
            <option value="3">⭐⭐⭐</option>
          </select>
        </p>
        <p>
          <textarea name="message" placeholder="하고 싶은 말" />
        </p>
        <button>보내기</button>
      </form>

      {sent && (
        <article>
          <p>이메일: {String(sent.email)}</p>
          <p>별점: {String(sent.rating)}</p>
          <p>내용: {String(sent.message)}</p>
        </article>
      )}
    </div>
  )
}
