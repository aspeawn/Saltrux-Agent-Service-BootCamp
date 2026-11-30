import { apiClient } from "./client.js";
import {
  requirePostList,
  requireValidPost,
} from "./responseValidation.js";

export async function getPosts({ signal } = {}) {
  const response = await apiClient.get("/posts", { signal });
  return requirePostList(response.data);
}

export async function getPostById(id, { signal } = {}) {
  const response = await apiClient.get(`/posts/${id}`, { signal });
  return requireValidPost(response.data, id);
}

export async function getAuthorPosts(authorId, { signal } = {}) {
  const response = await apiClient.get(`/users/${authorId}/posts`, { signal });
  const posts = requirePostList(response.data);

  if (posts.some((post) => post.userId !== authorId)) {
    throw new TypeError("The author posts response has an invalid shape.");
  }

  return posts;
}