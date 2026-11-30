import { Link, useLocation } from "react-router";

export default function NotFoundPage() {
  const location = useLocation();

  return (
    <section className="card" aria-labelledby="not-found-title">
      <h1 id="not-found-title" className="page-title">
        404 · 페이지를 찾을 수 없어요
      </h1>
      <p className="muted">
        <code>{location.pathname}</code>
        는 없는 주소입니다.
      </p>
      <div className="actions">
        <Link to="/" className="btn primary">
          홈으로
        </Link>
        <Link to="/posts" className="btn">
          게시글 목록
        </Link>
      </div>
    </section>
  );
}
