// Runtime validation coverage for: post API response and signal handling.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./client.js", () => ({
  apiClient: { get: vi.fn() },
}));

import { apiClient } from "./client.js";
import { getAuthorPosts, getPostById, getPosts } from "./posts.js";

afterEach(() => {
  vi.resetAllMocks();
});

describe("post API", () => {
  it("requests the post list with its abort signal and validates the response", async () => {
    const signal = new AbortController().signal;
    const posts = [{ id: 1, userId: 1, title: "Title", body: "Body" }];
    apiClient.get.mockResolvedValue({ data: posts });

    await expect(getPosts({ signal })).resolves.toEqual(posts);
    expect(apiClient.get).toHaveBeenCalledWith("/posts", { signal });
  });

  it("rejects malformed post-list responses", async () => {
    apiClient.get.mockResolvedValue({ data: [{}] });

    await expect(getPosts()).rejects.toThrow(TypeError);
  });

  it("maps an empty post response to not found", async () => {
    apiClient.get.mockResolvedValue({ data: {} });

    await expect(getPostById(99)).rejects.toMatchObject({
      name: "ResourceNotFoundError",
      status: 404,
    });
  });

  it("rejects posts returned for a different author", async () => {
    apiClient.get.mockResolvedValue({
      data: [{ id: 1, userId: 2, title: "Title", body: "Body" }],
    });

    await expect(getAuthorPosts(1)).rejects.toThrow(TypeError);
  });
});
