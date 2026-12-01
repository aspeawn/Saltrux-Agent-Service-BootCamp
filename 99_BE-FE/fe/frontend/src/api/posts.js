import client from "./client";
import { fromServerPage, toServerPaging } from "./paging";

// 게시글 목록. page 는 1부터 받는다. 서버는 항상 최신순으로 준다 (sort 는 무시된다).
// 돌려주는 값: { items: [{ id, title, authorName, categoryId, categoryName, createdAt }], page, size, totalElements, totalPages }
export async function getPosts(
  { categoryId, page = 1, size = 10 } = {},
  { signal } = {},
) {
  const params = toServerPaging({ page, size });
  if (categoryId) params.categoryId = categoryId;
  const data = await client.get("/posts", { params, signal });
  return fromServerPage(data);
}

// 게시글 상세: { id, title, content, author: { id, nickname }, category: { id, name }, referenceUrl, createdAt, updatedAt }
export function getPost(postId, { signal } = {}) {
  return client.get(`/posts/${postId}`, { signal });
}

// 작성: { title, content, categoryId, authorId, referenceUrl } → 상세와 같은 모양
export function createPost({
  title,
  content,
  categoryId,
  authorId,
  referenceUrl,
}) {
  return client.post("/posts", {
    title,
    content,
    categoryId,
    authorId,
    referenceUrl,
  });
}

// 수정: 바꿀 필드만 보내도 된다 → 상세와 같은 모양
export function updatePost(
  postId,
  { title, content, categoryId, referenceUrl },
) {
  return client.patch(`/posts/${postId}`, {
    title,
    content,
    categoryId,
    referenceUrl,
  });
}

// 삭제: 댓글·퀴즈도 함께 지워진다. 응답 본문 없음
export function deletePost(postId) {
  return client.delete(`/posts/${postId}`);
}
