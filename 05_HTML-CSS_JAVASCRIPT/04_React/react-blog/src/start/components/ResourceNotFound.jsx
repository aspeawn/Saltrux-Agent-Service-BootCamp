import { Link } from "react-router";

export default function ResourceNotFound({
  resourceLabel = "요청한 데이터",
}) {
  return (
    <section className="card" role="status">
      <h1 className="page-title">404 · 찾을 수 없는 데이터</h1>
      <p className="muted">{resourceLabel}이(가) 존재하지 않습니다.</p>
      <p>
        <Link to="/posts" className="btn">
          게시글 목록으로
        </Link>
      </p>
    </section>
  );
}
