import { useEffect, useState } from 'react'
import { isCanceled } from '../api/client'

// 화면이 열릴 때나 key 가 바뀔 때 api 함수를 부르고 결과를 들고 있는다.
// - load(signal) 은 api/ 의 함수를 부르는 함수여야 한다. 컴포넌트가 axios·fetch 를 직접 부르지 않는다.
// - key 가 바뀌면 이전 요청을 취소한다.
// - 결과에 어떤 key 의 결과인지 함께 적어 두고, 지금 key 와 다르면 "불러오는 중"으로 본다.
export default function useRequest(key, load) {
  const [result, setResult] = useState({ key: null, data: undefined, error: null })
  const [reloadCount, setReloadCount] = useState(0)
  const fullKey = `${key}#${reloadCount}`

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal).then(
      (data) => setResult({ key: fullKey, data, error: null }),
      (error) => {
        if (!isCanceled(error)) setResult({ key: fullKey, data: undefined, error })
      },
    )
    return () => controller.abort()
    // load 는 매 렌더 새로 만들어지므로 key 로만 다시 부른다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey])

  const loading = result.key !== fullKey
  return {
    loading,
    data: loading ? undefined : result.data,
    error: loading ? null : result.error,
    // 다시 불러오는 동안에도 이전 데이터를 보여 주고 싶을 때 쓴다
    staleData: result.data,
    reload: () => setReloadCount((n) => n + 1),
    // 서버 응답 없이 화면의 데이터만 고칠 때 (작성·삭제 후 등)
    setData: (updater) =>
      setResult((r) => ({ ...r, data: typeof updater === 'function' ? updater(r.data) : updater })),
  }
}
