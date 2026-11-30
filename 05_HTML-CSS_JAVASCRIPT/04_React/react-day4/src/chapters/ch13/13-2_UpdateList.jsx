import { useEffect, useState } from 'react'
import axios from 'axios'
import { createPost, deletePost, getPosts, updatePost } from './api/posts'

/**
 * 요청 이후의 목록 갱신 방법
 * 1. 상태값을 직접 수정함
 * -> 서버로 보낼 요청의 개수가 줄어들어 속도가 더 빨라질 수 있음 (작은 사이즈 어플리케이션 / 개인만 사용하는 데이터)
 * 
 * 2. 서버로 요청을 보내서 갱신함
 * -> 서버와 확실히 상태가 같아짐 (TanStackQuery -> 수정이후 자동으로 다시 받아오게 되어있음)
 */
export default function UpdateList() {
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [mode, setMode] = useState('local')
  const [reloadCount, setReloadCount] = useState(0)
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [log, setLog] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setIsLoading(true)
      try {
        setPosts(await getPosts(controller.signal))
      } catch (err) {
        if (!axios.isCancel(err)) setLog(`❌ 목록을 불러오지 못했어요: ${err.message}`)
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }
    load()
    return () => controller.abort()
  }, [reloadCount])

  function afterWrite(message, updateLocal) {
    setLog(message)
    if (mode === 'local') setPosts(updateLocal)
    else setReloadCount((count) => count + 1)
  }

  async function handleCreate(formData) {
    const title = formData.get('title').trim()
    if (!title) return
    try {
      const created = await createPost({ title, body: '새 글', userId: 1 })
      const newPost = { ...created, id: Date.now(), isNew: true }
      afterWrite(`✅ POST 성공 (서버가 준 id: ${created.id})`, (prev) => [newPost, ...prev])
    } catch (err) {
      setLog(`❌ 등록 실패: ${err.message}`)
    }
  }

  async function handleUpdate(post) {
    try {
      const updated = await updatePost(post.id, { ...post, title: editTitle })
      setEditingId(null)
      afterWrite(`✅ PUT /posts/${post.id} 성공`, (prev) => prev.map((p) => (p.id === post.id ? { ...p, ...updated } : p)))
    } catch (err) {
      setLog(`❌ 수정 실패: ${err.message}`)
    }
  }

  async function handleDelete(post) {
    try {
      await deletePost(post.id)
      afterWrite(`✅ DELETE /posts/${post.id} 성공`, (prev) => prev.filter((p) => p.id !== post.id))
    } catch (err) {
      setLog(`❌ 삭제 실패: ${err.message}`)
    }
  }

  return (
    <div className="stack">
      <div className="box row">
        <b>요청이 성공한 뒤</b>
        <label className="row">
          <input type="radio" checked={mode === 'local'} onChange={() => setMode('local')} />
          목록 state 직접 고치기
        </label>
        <label className="row">
          <input type="radio" checked={mode === 'refetch'} onChange={() => setMode('refetch')} />
          서버에서 다시 불러오기
        </label>
      </div>

      <form className="box row" action={handleCreate}>
        <input className="input" name="title" placeholder="새 글 제목" />
        <button className="btn primary">등록 (POST)</button>
      </form>

      {log && <p className="hint">{log}</p>}

      <div className="box">
        {isLoading ? (
          <p className="hint">⏳ 불러오는 중…</p>
        ) : (
          <table className="table">
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td style={{ width: 70 }}>{post.isNew ? <span className="badge">새 글</span> : `#${post.id}`}</td>
                  <td>
                    {editingId === post.id ? (
                      <input className="input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                    ) : (
                      post.title
                    )}
                  </td>
                  <td style={{ width: 240 }}>
                    <div className="row" style={{ flexWrap: 'nowrap' }}>
                      {editingId === post.id ? (
                        <>
                          <button className="btn primary" onClick={() => handleUpdate(post)}>
                            저장 (PUT)
                          </button>
                          <button className="btn" onClick={() => setEditingId(null)}>
                            취소
                          </button>
                        </>
                      ) : (
                        <>
                          {!post.isNew && (
                            <button
                              className="btn"
                              onClick={() => {
                                setEditingId(post.id)
                                setEditTitle(post.title)
                              }}
                            >
                              수정
                            </button>
                          )}
                          <button className="btn" onClick={() => handleDelete(post)}>
                            삭제 (DELETE)
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="note">
        <h3>👉 확인해 보세요</h3>
        <ul>
          <li>"직접 고치기": 등록 · 수정 · 삭제가 바로 화면에 반영된다 (서버 응답 + setPosts)</li>
          <li>"다시 불러오기"로 바꾸고 삭제 → 잠깐 불러오는 중이 뜬 뒤 글이 그대로 있다 → 가짜 서버라 실제로는 안 지워졌기 때문</li>
          <li>진짜 서버(5~6일차 Spring Boot)라면 두 방법 모두 같은 결과가 나온다</li>
        </ul>
      </div>
    </div>
  )
}
