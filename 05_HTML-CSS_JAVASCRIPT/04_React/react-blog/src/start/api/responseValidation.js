import { ResourceNotFoundError } from "./errors.js";

export function parsePositiveId(value) {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    (typeof value === "string" && !/^\d+$/.test(value))
  ) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function requireMatchingEntityId(entity, requestedId, resourceName) {
  if (
    !entity ||
    typeof entity !== "object" ||
    Array.isArray(entity) ||
    entity.id !== requestedId
  ) {
    throw new ResourceNotFoundError(resourceName, requestedId);
  }

  return entity;
}

export function isValidPost(post) {
  return (
    post &&
    typeof post === "object" &&
    !Array.isArray(post) &&
    Number.isSafeInteger(post.id) &&
    post.id > 0 &&
    Number.isSafeInteger(post.userId) &&
    post.userId > 0 &&
    typeof post.title === "string" &&
    typeof post.body === "string"
  );
}

export function requirePostList(posts) {
  if (!Array.isArray(posts) || posts.some((post) => !isValidPost(post))) {
    throw new TypeError("The posts response has an invalid shape.");
  }

  return posts;
}

export function requireValidPost(post, requestedId) {
  requireMatchingEntityId(post, requestedId, "Post");

  if (!isValidPost(post)) {
    throw new TypeError("The post response has an invalid shape.");
  }

  return post;
}

export function requireValidAuthor(author, requestedId) {
  requireMatchingEntityId(author, requestedId, "Author");

  if (typeof author.name !== "string" || author.name.length === 0) {
    throw new TypeError("The author response has an invalid shape.");
  }

  return author;
}
