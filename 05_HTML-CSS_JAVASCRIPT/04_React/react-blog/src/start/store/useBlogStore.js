import { create } from "zustand";
import {
  getRequestErrorMessage,
  isRequestCanceled,
  isResourceNotFound,
} from "../api/errors.js";
import { getAuthorById } from "../api/authors.js";
import { getAuthorPosts, getPostById, getPosts } from "../api/posts.js";

export const REQUEST_STATUS = Object.freeze({
  IDLE: "idle",
  LOADING: "loading",
  SUCCESS: "success",
  ERROR: "error",
  NOT_FOUND: "notFound",
});

const createRequestState = (data = null) => ({
  data,
  status: REQUEST_STATUS.IDLE,
  error: null,
});

const updateKeyedResource = (state, collection, id, patch, initialData) => ({
  [collection]: {
    ...state[collection],
    [id]: {
      ...createRequestState(initialData),
      ...state[collection][id],
      ...patch,
    },
  },
});

let postsRequestSequence = 0;
let postRequestSequence = 0;
let authorRequestSequence = 0;
let authorPostsRequestSequence = 0;

export const useBlogStore = create((set, get) => ({
  posts: createRequestState([]),
  postsById: {},
  authorsById: {},
  authorPostsById: {},

  loadPosts: async (signal) => {
    const requestId = ++postsRequestSequence;
    get().setPostsState({
      data: [],
      status: REQUEST_STATUS.LOADING,
      error: null,
    });

    try {
      const posts = await getPosts({ signal });
      if (requestId !== postsRequestSequence) return;

      get().setPostsState({
        data: posts,
        status: REQUEST_STATUS.SUCCESS,
        error: null,
      });
    } catch (error) {
      if (requestId !== postsRequestSequence || isRequestCanceled(error)) {
        return;
      }

      get().setPostsState({
        status: REQUEST_STATUS.ERROR,
        error: getRequestErrorMessage(error, "게시글"),
      });
    }
  },

  loadPost: async (id, signal) => {
    const requestId = ++postRequestSequence;
    get().setPostState(id, {
      data: null,
      status: REQUEST_STATUS.LOADING,
      error: null,
    });

    try {
      const post = await getPostById(id, { signal });
      if (requestId !== postRequestSequence) return;

      get().setPostState(id, {
        data: post,
        status: REQUEST_STATUS.SUCCESS,
        error: null,
      });
    } catch (error) {
      if (requestId !== postRequestSequence || isRequestCanceled(error)) {
        return;
      }

      get().setPostState(
        id,
        isResourceNotFound(error)
          ? { data: null, status: REQUEST_STATUS.NOT_FOUND, error: null }
          : {
              data: null,
              status: REQUEST_STATUS.ERROR,
              error: getRequestErrorMessage(error, "게시글"),
            },
      );
    }
  },

  loadAuthor: async (id, signal) => {
    const requestId = ++authorRequestSequence;
    get().setAuthorState(id, {
      data: null,
      status: REQUEST_STATUS.LOADING,
      error: null,
    });

    try {
      const author = await getAuthorById(id, { signal });
      if (requestId !== authorRequestSequence) return;

      get().setAuthorState(id, {
        data: author,
        status: REQUEST_STATUS.SUCCESS,
        error: null,
      });
    } catch (error) {
      if (requestId !== authorRequestSequence || isRequestCanceled(error)) {
        return;
      }

      get().setAuthorState(
        id,
        isResourceNotFound(error)
          ? { data: null, status: REQUEST_STATUS.NOT_FOUND, error: null }
          : {
              data: null,
              status: REQUEST_STATUS.ERROR,
              error: getRequestErrorMessage(error, "작성자 정보"),
            },
      );
    }
  },

  loadAuthorPosts: async (id, signal) => {
    const requestId = ++authorPostsRequestSequence;
    get().setAuthorPostsState(id, {
      data: [],
      status: REQUEST_STATUS.LOADING,
      error: null,
    });

    try {
      const posts = await getAuthorPosts(id, { signal });
      if (requestId !== authorPostsRequestSequence) return;

      get().setAuthorPostsState(id, {
        data: posts,
        status: REQUEST_STATUS.SUCCESS,
        error: null,
      });
    } catch (error) {
      if (
        requestId !== authorPostsRequestSequence ||
        isRequestCanceled(error)
      ) {
        return;
      }

      get().setAuthorPostsState(id, {
        data: [],
        status: REQUEST_STATUS.ERROR,
        error: getRequestErrorMessage(error, "작성자 게시글"),
      });
    }
  },

  setPostsState: (patch) =>
    set((state) => ({
      posts: { ...state.posts, ...patch },
    })),

  setPostState: (id, patch) =>
    set((state) => updateKeyedResource(state, "postsById", id, patch, null)),

  setAuthorState: (id, patch) =>
    set((state) => updateKeyedResource(state, "authorsById", id, patch, null)),

  setAuthorPostsState: (id, patch) =>
    set((state) =>
      updateKeyedResource(state, "authorPostsById", id, patch, []),
    ),
}));
