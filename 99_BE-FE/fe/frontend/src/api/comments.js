import client, { textBody } from "./client";
import { fromServerPage, toServerPaging } from "./paging";

// 댓글 목록. page 는 1부터 받는다. 서버는 항상 오래된 순(작성 순)으로 준다.
// 돌려주는 값: { items: [{ id, postId, body, author: { id, nickname }, createdAt, updatedAt }], page, size, totalElements, totalPages }
export async function getComments(
  postId,
  { page = 1, size = 20 } = {},
  { signal } = {},
) {
  const data = await client.get(`/posts/${postId}/comments`, {
    params: toServerPaging({ page, size }),
    signal,
  });
  return fromServerPage(data);
}

// 가장 최근 댓글 1개와 전체 댓글 수.
// 서버는 댓글을 오래된 순으로만 주므로, 먼저 전체 수를 알아낸 뒤 마지막 항목을 다시 부른다 (최대 2번 요청).
// 돌려주는 값: { latest: 댓글 또는 null, total }
export async function getLatestComment(postId, { signal } = {}) {
  const first = await getComments(postId, { page: 1, size: 1 }, { signal });
  const total = first.totalElements;
  if (total <= 1) return { latest: first.items[0] ?? null, total };
  const last = await getComments(postId, { page: total, size: 1 }, { signal });
  return { latest: last.items[0] ?? first.items[0] ?? null, total };
}

// 작성. body 1~1000자
export function createComment(postId, { authorId, body }) {
  return client.post(`/posts/${postId}/comments`, { authorId, body });
}

// 수정. 서버는 이름 없는 문자열 하나를 새 본문으로 받는다 → text/plain 으로 보낸다
export function updateComment(commentId, body) {
  return client.patch(`/comments/${commentId}`, body, textBody);
}

// 삭제. 응답 본문 없음
export function deleteComment(commentId) {
  return client.delete(`/comments/${commentId}`);
}
