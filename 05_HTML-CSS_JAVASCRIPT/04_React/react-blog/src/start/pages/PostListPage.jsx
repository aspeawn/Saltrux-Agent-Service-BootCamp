import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import { REQUEST_STATUS, useBlogStore } from "../store/useBlogStore";

const PAGE_SIZE = 15;

export default function PostListPage() {
  const posts = useBlogStore((state) => state.posts);
  const loadPosts = useBlogStore((state) => state.loadPosts);
  const activeRequest = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageCount = Math.ceil(posts.data.length / PAGE_SIZE);
  const displayedPage = Math.min(currentPage, Math.max(pageCount, 1));
  const visiblePosts = posts.data.slice(
    (displayedPage - 1) * PAGE_SIZE,
    displayedPage * PAGE_SIZE,
  );

  useEffect(() => {
    const controller = new AbortController();
    activeRequest.current = controller;
    loadPosts(controller.signal);

    return () => {
      controller.abort();
      if (activeRequest.current === controller) {
        activeRequest.current = null;
      }
    };
  }, [loadPosts]);

  const handleRetry = useCallback(() => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    loadPosts(controller.signal);
  }, [loadPosts]);

  return (
    <section aria-labelledby="post-list-title">
      <h1 id="post-list-title" className="page-title">
        글 목록
      </h1>
      {posts.status === REQUEST_STATUS.LOADING ||
      posts.status === REQUEST_STATUS.IDLE ? (
        <LoadingState message="게시글을 불러오는 중입니다." />
      ) : null}
      {posts.status === REQUEST_STATUS.ERROR ? (
        <ErrorState message={posts.error} onRetry={handleRetry} />
      ) : null}
      {posts.status === REQUEST_STATUS.SUCCESS && posts.data.length === 0 ? (
        <EmptyState message="게시글이 없습니다." />
      ) : null}
      {posts.status === REQUEST_STATUS.SUCCESS && posts.data.length > 0 ? (
        <ul className="post-list" aria-label="게시글 목록">
          {visiblePosts.map((post) => (
            <li key={post.id} className="post-item">
              <span className="muted">#{post.id}</span>
              <Link to={`/posts/${post.id}`}>{post.title}</Link>
              <Link
                className="muted author-link"
                to={`/authors/${post.userId}`}
                aria-label={`게시글 ${post.id} 작성자 페이지`}
              >
                작성자 #{post.userId}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {posts.status === REQUEST_STATUS.SUCCESS && pageCount > 1 ? (
        <nav className="pagination" aria-label="게시글 페이지 이동">
          <button
            className="btn"
            type="button"
            disabled={displayedPage === 1}
            onClick={() => setCurrentPage(displayedPage - 1)}
          >
            이전 페이지
          </button>
          <span className="pagination-status" aria-live="polite">
            페이지 {displayedPage} / {pageCount}
          </span>
          <button
            className="btn"
            type="button"
            disabled={displayedPage === pageCount}
            onClick={() => setCurrentPage(displayedPage + 1)}
          >
            다음 페이지
          </button>
        </nav>
      ) : null}
    </section>
  );
}
