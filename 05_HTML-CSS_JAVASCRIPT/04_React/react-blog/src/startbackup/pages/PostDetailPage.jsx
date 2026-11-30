import { useParams, Link } from "react-router";

export default function PostDetailPage() {
  /**
   *  useParams() : 동적 라우팅으로 전달된 파라미터 값을 꺼냄
   * -> 항상 문자열 ! 숫자로 계산하려면 Number(postId)
   */
  const { postId } = useParams();
  const id = Number(postId);
  return (
    <>
      <h1 className="page-title">글 상세</h1>
      <div className="card">
        <p>
          주소에서 꺼낸 postId: <b>{postId}</b>
        </p>
        <p>(typeof: {typeof postId})</p>
        <p className="muted">2단계에서 이 번호로 서버에 글 내용을 요청한다</p>
      </div>

      <p>
        <Link to="/posts" className="btn">
          목록
        </Link>
        {id > 1 && (
          <Link to={`/posts/${id - 1}`} className="btn">
            이전글
          </Link>
        )}
        <Link to={`/posts/${id + 1}`} className="btn">
          다음글
        </Link>
      </p>
    </>
  );
}
