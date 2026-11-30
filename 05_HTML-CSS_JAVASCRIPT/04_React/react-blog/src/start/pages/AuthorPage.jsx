import { useCallback, useEffect, useRef } from "react";
import { Link, useParams } from "react-router";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import ResourceNotFound from "../components/ResourceNotFound";
import { parsePositiveId } from "../api/responseValidation.js";
import { REQUEST_STATUS, useBlogStore } from "../store/useBlogStore";

function getProfileDetails(author) {
  const address = author.address;
  const addressValue =
    address && typeof address === "object"
      ? [address.street, address.suite, address.city, address.zipcode]
          .filter((value) => typeof value === "string" && value.length > 0)
          .join(", ")
      : "";

  return [
    ["사용자명", author.username],
    ["이메일", author.email],
    ["전화번호", author.phone],
    ["웹사이트", author.website],
    ["회사", author.company?.name],
    ["주소", addressValue],
  ].filter(([, value]) => typeof value === "string" && value.length > 0);
}

export default function AuthorPage() {
  const { userId: userIdParam } = useParams();
  const userId = parsePositiveId(userIdParam);
  const authorState = useBlogStore((state) =>
    userId ? state.authorsById[userId] : undefined,
  );
  const postsState = useBlogStore((state) =>
    userId ? state.authorPostsById[userId] : undefined,
  );
  const loadAuthor = useBlogStore((state) => state.loadAuthor);
  const loadAuthorPosts = useBlogStore((state) => state.loadAuthorPosts);
  const activeRequests = useRef({ profile: null, posts: null });

  useEffect(() => {
    if (userId === null) return undefined;

    const profileController = new AbortController();
    const postsController = new AbortController();
    activeRequests.current = {
      profile: profileController,
      posts: postsController,
    };
    loadAuthor(userId, profileController.signal);
    loadAuthorPosts(userId, postsController.signal);

    return () => {
      profileController.abort();
      postsController.abort();
      activeRequests.current = { profile: null, posts: null };
    };
  }, [userId, loadAuthor, loadAuthorPosts]);

  const retryProfile = useCallback(() => {
    if (userId === null) return;

    activeRequests.current.profile?.abort();
    const controller = new AbortController();
    activeRequests.current.profile = controller;
    loadAuthor(userId, controller.signal);
  }, [userId, loadAuthor]);

  const retryPosts = useCallback(() => {
    if (userId === null) return;

    activeRequests.current.posts?.abort();
    const controller = new AbortController();
    activeRequests.current.posts = controller;
    loadAuthorPosts(userId, controller.signal);
  }, [userId, loadAuthorPosts]);

  const profileStatus =
    userId === null
      ? REQUEST_STATUS.NOT_FOUND
      : authorState?.status ?? REQUEST_STATUS.IDLE;
  const postsStatus = postsState?.status ?? REQUEST_STATUS.IDLE;

  if (profileStatus === REQUEST_STATUS.NOT_FOUND) {
    return <ResourceNotFound resourceLabel="작성자" />;
  }

  return (
    <section aria-labelledby="author-page-title">
      {profileStatus === REQUEST_STATUS.LOADING ||
      profileStatus === REQUEST_STATUS.IDLE ? (
        <>
          <h1 id="author-page-title" className="page-title">
            작성자
          </h1>
          <LoadingState message="작성자 정보를 불러오는 중입니다." />
        </>
      ) : null}
      {profileStatus === REQUEST_STATUS.ERROR ? (
        <>
          <h1 id="author-page-title" className="page-title">
            작성자
          </h1>
          <ErrorState message={authorState.error} onRetry={retryProfile} />
        </>
      ) : null}
      {profileStatus === REQUEST_STATUS.SUCCESS ? (
        <>
          <h1 id="author-page-title" className="page-title">
            {authorState.data.name}
          </h1>
          <section className="card" aria-label="작성자 프로필">
            <dl className="profile-details">
              {getProfileDetails(authorState.data).map(([label, value]) => (
                <div className="profile-detail" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <h2 className="section-title">작성한 글</h2>
          {postsStatus === REQUEST_STATUS.LOADING ||
          postsStatus === REQUEST_STATUS.IDLE ? (
            <LoadingState message="작성자의 게시글을 불러오는 중입니다." />
          ) : null}
          {postsStatus === REQUEST_STATUS.ERROR ? (
            <ErrorState message={postsState.error} onRetry={retryPosts} />
          ) : null}
          {postsStatus === REQUEST_STATUS.SUCCESS &&
          postsState.data.length === 0 ? (
            <EmptyState message="작성한 게시글이 없습니다." />
          ) : null}
          {postsStatus === REQUEST_STATUS.SUCCESS &&
          postsState.data.length > 0 ? (
            <ul className="post-list" aria-label="작성자 게시글 목록">
              {postsState.data.map((post) => (
                <li key={post.id} className="post-item">
                  <span className="muted">#{post.id}</span>
                  <Link to={`/posts/${post.id}`}>{post.title}</Link>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
