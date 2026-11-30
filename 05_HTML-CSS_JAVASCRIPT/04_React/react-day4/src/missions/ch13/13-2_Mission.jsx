// 🎯 미션 13-2. 🐞 서버는 성공했는데 화면이 그대로 — 목록 갱신
// 🧩 패턴 — 요청이 성공한 뒤 목록 state를 직접 고친다 (불변성)
//
// 상황: AI가 만든 할 일 목록. Network 탭을 보면 POST · DELETE 요청은 성공(201 · 200)하는데,
//       추가해도 목록에 안 생기고, 삭제해도 목록에서 안 사라진다!
//
// 순서
//   1. 할 일을 추가하고 삭제해 본다. Network 탭에서 요청이 성공한 것도 확인한다
//   2. 🐞 handleAdd: 서버가 돌려준 새 할 일을 받아 놓기만 하고, 화면이 들고 있는 todos는 그대로다
//      → 응답으로 받은 할 일을 todos 맨 앞에 넣은 "새 배열"을 set 한다
//      ⚠️ 가짜 서버라 id가 항상 201로 온다 → 목록에 넣을 때 id를 Date.now() 로 바꿔 넣자 (key가 겹치지 않게)
//   3. 🐞 handleDelete: splice로 원본 배열을 고친 뒤 같은 배열을 set 한다 (2일차 05-1과 같은 버그)
//      → 원본은 건드리지 말고, 그 id만 빠진 새 배열을 만든다
//   4. (도전) 체크박스를 누르면 완료 여부를 서버에 PATCH로 보내고, 목록에서도 그 할 일만 바꾼다
//      PATCH 주소: BASE_URL + '/todos/번호'   보낼 데이터: { completed: true 또는 false }
//
// ✅ 확인: 추가하면 맨 위에 생기고, 삭제하면 바로 사라진다
// 💡 가짜 서버라 새로고침하면 처음 5개로 돌아간다 — 고장이 아니다
// 📖 막히면: 13-2 예제
import { useEffect, useState } from 'react'
import axios from 'axios'

const BASE_URL = 'https://jsonplaceholder.typicode.com'

export default function Mission() {
  const [todos, setTodos] = useState([])
  const [title, setTitle] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    axios
      .get(`${BASE_URL}/todos`, { params: { _limit: 5 }, signal: controller.signal })
      .then((response) => setTodos(response.data))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    if (!title.trim()) return
    const response = await axios.post(`${BASE_URL}/todos`, { title: title.trim(), completed: false, userId: 1 })
    console.log('서버가 돌려준 할 일:', response.data) // 🐞
    setTitle('')
  }

  async function handleDelete(id) {
    await axios.delete(`${BASE_URL}/todos/${id}`)
    const index = todos.findIndex((todo) => todo.id === id)
    todos.splice(index, 1) // 🐞
    setTodos(todos)
  }

  return (
    <div>
      <h3>✅ 할 일</h3>
      <form onSubmit={handleAdd}>
        <input placeholder="할 일" value={title} onChange={(e) => setTitle(e.target.value)} /> <button>추가</button>
      </form>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <input type="checkbox" checked={todo.completed} readOnly /> {todo.title}{' '}
            <button onClick={() => handleDelete(todo.id)}>삭제</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
