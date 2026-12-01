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

// 서버와 같은 제한 (이름 앞뒤 공백은 서버도 지운다)
export const CATEGORY_NAME_MAX = 50

// 카테고리를 만들고 { id, name } 을 돌려준다.
// 같은 이름이 있으면 409 CATEGORY_NAME_DUPLICATE. 성공하면 캐시를 비워 다른 화면이 새 목록을 받게 한다.
export async function createCategory(name) {
  const created = await client.post('/categories', { name })
  cache = null
  return created
}

// 서버의 목록 순서(이름 오름차순, DB 정렬 규칙: 대소문자 무시, 영문이 한글보다 앞)에 맞춰 새 카테고리를 끼워 넣는다
export function insertCategory(list, category) {
  return [...(list ?? []), category].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
}
