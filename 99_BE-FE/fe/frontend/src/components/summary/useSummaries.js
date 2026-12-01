import { useCallback, useEffect, useRef, useState } from 'react'
import { isCanceled } from '../../api/client'
import { getSummary, summarizePost } from '../../api/summary'

// 게시글별 요약 상태를 화면이 들고 있는다.
// entries[postId] = {
//   stored:   저장된 요약 읽기 상태. undefined(아직) | 'loading' | 'done' | 'error'
//   storedError,
//   data:     { summary, createdAt, ... } 또는 null(요약 없음)
//   loading:  AI 요약 중인지, startedAt, error: AI 요약 실패
// }
// - autoIds 를 주면 그 글들의 저장된 요약을 바로 읽는다 (요약 노트).
//   주지 않으면 load(postId) 를 부를 때 읽는다 (퀴즈 카드에서 요약을 펼칠 때).
// - AI 요약은 사용자가 버튼을 눌렀을 때만 request(postId) 로 부른다.
// - 화면을 떠나면 진행 중인 요청을 모두 취소한다.
export default function useSummaries(autoIds) {
  const [entries, setEntries] = useState({})
  const controllers = useRef(new Map()) // `${kind}:${postId}` → AbortController
  const requested = useRef(new Set()) // 저장된 요약을 이미 읽었거나 읽는 중인 글

  useEffect(() => {
    const map = controllers.current
    return () => map.forEach((c) => c.abort())
  }, [])

  // entries[postId] 의 일부만 고친다. update 는 객체 또는 (지금 값) => 객체
  const patch = useCallback(
    (postId, update) =>
      setEntries((e) => ({ ...e, [postId]: { ...e[postId], ...(typeof update === 'function' ? update(e[postId] ?? {}) : update) } })),
    [],
  )

  const load = useCallback((postId, { force = false } = {}) => {
    if (requested.current.has(postId) && !force) return
    requested.current.add(postId)
    const map = controllers.current
    const key = `get:${postId}`
    map.get(key)?.abort()
    const controller = new AbortController()
    map.set(key, controller)

    patch(postId, { stored: 'loading', storedError: null })
    getSummary(postId, { signal: controller.signal })
      .then((data) =>
        // 읽는 동안 AI 요약을 새로 받았거나 요약 중이면 그것을 그대로 둔다
        patch(postId, (cur) => (cur.loading || cur.data ? { stored: 'done' } : { stored: 'done', data })),
      )
      .catch((error) => {
        if (isCanceled(error)) return
        requested.current.delete(postId) // 실패는 기억하지 않는다. 다시 시도할 수 있게
        patch(postId, { stored: 'error', storedError: error })
      })
      .finally(() => {
        if (map.get(key) === controller) map.delete(key)
      })
  }, [patch])

  const autoKey = autoIds?.join(',') ?? ''
  useEffect(() => {
    if (!autoKey) return
    autoKey.split(',').forEach((id) => load(Number(id)))
  }, [autoKey, load])

  const request = useCallback(async (postId) => {
    const map = controllers.current
    const key = `ai:${postId}`
    map.get(key)?.abort()
    const controller = new AbortController()
    map.set(key, controller)

    patch(postId, { loading: true, error: null, startedAt: Date.now() })
    try {
      const data = await summarizePost(postId, { signal: controller.signal })
      patch(postId, { data, loading: false, error: null, stored: 'done', storedError: null })
    } catch (error) {
      if (isCanceled(error)) return
      // 요약하는 동안 글이 수정됐으면 서버의 요약도 지워졌다. 들고 있던 요약을 버린다
      const stale = error.code === 'POST_CHANGED_DURING_SUMMARY'
      patch(postId, (cur) => ({ loading: false, error, data: stale ? null : cur.data }))
    } finally {
      if (map.get(key) === controller) map.delete(key)
    }
  }, [patch])

  return { entries, load, request }
}
