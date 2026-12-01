import { useCallback, useEffect, useRef, useState } from 'react'
import { isCanceled } from '../../api/client'
import { summarizePost } from '../../api/summary'

// 게시글별 요약 요청 상태를 화면이 들고 있는다.
// entries[postId] = { data, loading, error, startedAt }
// - 사용자가 버튼을 눌렀을 때만 request(postId) 를 부른다 (매번 AI 가 새로 만든다)
// - 재요약 중에는 이전 요약을 흐리게 남겨 둔다
// - 화면을 떠나면 진행 중인 요청을 취소한다
export default function useSummaries() {
  const [entries, setEntries] = useState({})
  const controllers = useRef(new Map())

  useEffect(() => {
    const map = controllers.current
    return () => map.forEach((c) => c.abort())
  }, [])

  const request = useCallback(async (postId) => {
    const map = controllers.current
    map.get(postId)?.abort()
    const controller = new AbortController()
    map.set(postId, controller)

    setEntries((e) => ({ ...e, [postId]: { ...e[postId], loading: true, error: null, startedAt: Date.now() } }))
    try {
      const data = await summarizePost(postId, { signal: controller.signal })
      setEntries((e) => ({ ...e, [postId]: { data, loading: false, error: null } }))
    } catch (error) {
      if (isCanceled(error)) return
      setEntries((e) => ({ ...e, [postId]: { ...e[postId], loading: false, error } }))
    } finally {
      if (map.get(postId) === controller) map.delete(postId)
    }
  }, [])

  return { entries, request }
}
