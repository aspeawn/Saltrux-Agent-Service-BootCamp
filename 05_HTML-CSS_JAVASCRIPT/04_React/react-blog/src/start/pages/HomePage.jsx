import { Link } from "react-router";

export default function HomePage() {
  return (
    <>
      <h1 className="page-title">📝 React Blog</h1>
      <div className="card">
        <p>JSONPlaceholder의 게시글과 사용자 데이터를 둘러보는 블로그입니다.</p>
        <p>
          <Link to="/posts" className="btn primary">
            글 목록 보기
          </Link>
        </p>
      </div>
    </>
  )
}
