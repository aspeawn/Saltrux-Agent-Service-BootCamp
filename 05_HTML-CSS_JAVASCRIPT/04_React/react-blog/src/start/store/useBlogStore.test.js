// Runtime validation coverage for: post-list state and stale response handling.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../api/posts.js", () => ({
  getAuthorPosts: vi.fn(),
  getPostById: vi.fn(),
  getPosts: vi.fn(),
}));

vi.mock("../api/authors.js", () => ({
  getAuthorById: vi.fn(),
}));

import { getPosts } from "../api/posts.js";
import { REQUEST_STATUS, useBlogStore } from "./useBlogStore.js";

beforeEach(() => {
  vi.resetAllMocks();
  useBlogStore.setState({
    posts: { data: [], status: REQUEST_STATUS.IDLE, error: null },
    postsById: {},
    authorsById: {},
    authorPostsById: {},
  });
});

describe("post-list store", () => {
  it("stores successfully loaded posts", async () => {
    const posts = [{ id: 1, userId: 1, title: "Title", body: "Body" }];
    getPosts.mockResolvedValue(posts);

    await useBlogStore.getState().loadPosts();

    expect(useBlogStore.getState().posts).toEqual({
      data: posts,
      status: REQUEST_STATUS.SUCCESS,
      error: null,
    });
  });

  it("ignores an older response after a newer request completes", async () => {
    let resolveOlderRequest;
    const olderResponse = new Promise((resolve) => {
      resolveOlderRequest = resolve;
    });
    const latestPosts = [
      { id: 2, userId: 1, title: "Latest", body: "Body" },
    ];
    getPosts.mockReturnValueOnce(olderResponse).mockResolvedValueOnce(latestPosts);

    const olderRequest = useBlogStore.getState().loadPosts();
    const latestRequest = useBlogStore.getState().loadPosts();
    await latestRequest;
    resolveOlderRequest([{ id: 1, userId: 1, title: "Older", body: "Body" }]);
    await olderRequest;

    expect(useBlogStore.getState().posts.data).toEqual(latestPosts);
  });
});
