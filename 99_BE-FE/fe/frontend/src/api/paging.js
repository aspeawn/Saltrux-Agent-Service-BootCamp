// 목록의 page 는 서버에서 0부터, 화면과 URL 에서 1부터 센다. 변환은 이 파일에서만 한다.
// 서버 응답: { items, page, size, totalElements }. totalPages 는 없어서 계산한다.

export function toServerPaging({ page = 1, size } = {}) {
  const params = { page: Math.max(0, Number(page) - 1) }
  if (size) params.size = size
  return params
}

export function fromServerPage(data) {
  const size = data.size || 1
  const totalElements = data.totalElements ?? 0
  return {
    items: data.items ?? [],
    page: (data.page ?? 0) + 1,
    size,
    totalElements,
    totalPages: Math.max(1, Math.ceil(totalElements / size)),
  }
}
