import client from './client'

// 게시글 요약은 서버에 글마다 하나 저장된다.
// 돌려주는 값: { postId, title, summary, createdAt }
// summary 는 보통 "핵심 주제: …\n주요 내용: …\n핵심 키워드: …" 세 줄이다.

// 저장된 요약을 읽는다. AI 를 부르지 않는다. 아직 요약이 없으면 null.
// 글이 없으면 404 POST_NOT_FOUND. 글의 제목·본문이 바뀌면 서버가 요약을 지우므로 다시 null 이 된다.
export function getSummary(postId, { signal } = {}) {
  return client.get(`/posts/${postId}/summary`, { signal })
}

// AI 로 요약을 새로 만들어 저장한다 (10~20초). 이미 있으면 새 결과로 바뀐다.
// 비용이 들므로 사용자가 버튼을 눌렀을 때만 부른다.
// AI 가 실패하면(502) 기존 요약은 서버에 그대로 남는다.
// 요약하는 동안 글이 수정되면 저장하지 않고 409 POST_CHANGED_DURING_SUMMARY.
export function summarizePost(postId, { signal } = {}) {
  return client.post(`/posts/${postId}/summary`, null, { signal })
}
