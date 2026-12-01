import client from './client'

// 카테고리는 거의 바뀌지 않으므로 모듈에 한 번 받아 둔다.
// 여러 화면이 같은 요청을 공유하므로 signal 을 붙이지 않는다. 실패하면 캐시를 비워 다음에 다시 부른다.
let cache = null

export function getCategories() {
  if (!cache) {
    cache = client.get('/categories').catch((error) => {
      cache = null
      throw error
    })
  }
  return cache
}
