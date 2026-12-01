import client from './client'

// 게시글 요약. 저장되지 않고 부를 때마다 AI 가 새로 만든다 (10~20초).
// 비용이 들므로 화면을 열 때 자동으로 부르지 말고 사용자가 버튼을 눌렀을 때만 부른다.
// 돌려주는 값: { postId, title, summary }
// summary 는 보통 "핵심 주제: …\n주요 내용: …\n핵심 키워드: …" 세 줄이다.
export function summarizePost(postId, { signal } = {}) {
  return client.post(`/posts/${postId}/summary`, null, { signal })
}
