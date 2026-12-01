// 목록 화면의 조건(카테고리·페이지·개수)을 URL 쿼리스트링과 주고받는다.
// 페이지는 화면 기준 1부터. 서버 기준 변환은 api/paging.js 가 한다.

// sizes 의 첫 값이 기본 개수다. 잘못된 값은 기본값으로 바꾼다.
export function readListQuery(searchParams, sizes = [10]) {
  const category = Number(searchParams.get('category')) || null
  const page = Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1)
  const sizeParam = Number(searchParams.get('size'))
  const size = sizes.includes(sizeParam) ? sizeParam : sizes[0]
  return { category, page, size }
}

// 기본값은 주소에 적지 않는다. '?category=2&page=3' 또는 ''
export function buildListQuery({ category, page, size }, sizes = [10]) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (page > 1) params.set('page', page)
  if (size && size !== sizes[0]) params.set('size', size)
  const s = params.toString()
  return s ? `?${s}` : ''
}
