import { useCallback, useEffect, useRef } from "react";
import { Link, useParams } from "react-router";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import ResourceNotFound from "../components/ResourceNotFound";
import { parsePositiveId } from "../api/responseValidation.js";
import { REQUEST_STATUS, useBlogStore } from "../store/useBlogStore";

export default function PostDetailPage() {
  const { postId } = useParams();
  const id = parsePositiveId(postId);
  const postState = useBlogStore((state) =>
    id ? state.postsById[id] : undefined,
  );
  const loadPost = useBlogStore((state) => state.loadPost);
  const activeRequest = useRef(null);

  useEffect(() => {
    if (id === null) return undefined;

    const controller = new AbortController();
    activeRequest.current = controller;
    loadPost(id, controller.signal);

    return () => {
      controller.abort();
      if (activeRequest.current === controller) {
        activeRequest.current = null;
      }
    };
  }, [id, loadPost]);

  const handleRetry = useCallback(() => {
    if (id === null) return;

    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    loadPost(id, controller.signal);
  }, [id, loadPost]);

  const status =
    id === null ? REQUEST_STATUS.NOT_FOUND : postState?.status ?? REQUEST_STATUS.IDLE;

  if (status === REQUEST_STATUS.NOT_FOUND) {
    return <ResourceNotFound resourceLabel="게시글" />;
  }

  return (
    <section aria-labelledby="post-detail-title">
      {status === REQUEST_STATUS.LOADING || status === REQUEST_STATUS.IDLE ? (
        <>
          <h1 id="post-detail-title" className="page-title">
            글 상세
          </h1>
          <LoadingState message="게시글을 불러오는 중입니다." />
        </>
      ) : null}
      {status === REQUEST_STATUS.ERROR ? (
        <>
          <h1 id="post-detail-title" className="page-title">
            글 상세
          </h1>
          <ErrorState message={postState.error} onRetry={handleRetry} />
        </>
      ) : null}
      {status === REQUEST_STATUS.SUCCESS ? (
        <>
          <h1 id="post-detail-title" className="page-title">
            {postState.data.title}
          </h1>
          <article className="card">
            <p className="muted">게시글 #{postState.data.id}</p>
            <p className="post-body">{postState.data.body}</p>
          </article>
          <div className="actions">
            <Link to={`/authors/${postState.data.userId}`} className="btn">
              작성자 보기
            </Link>
            <Link to="/posts" className="btn">
              목록으로
            </Link>
          </div>
        </>
      ) : null}
    </section>
  );
}
