import { useNavigate, useLocation } from "react-router";
/**
 * useNavigate = 링크클릭이 아닌 코드로 주소를 바꾸는 함수
 * navigate('/') : 문자열안의 경로로 이동
 * navigate(-1) : 뒤로가기
 * Link는 사용자 클릭 시 이동, Navigate는 코드로 이동
 */
export default function NotFoundPage() {
  const navigate = useNavigate();
  const location = useLocation(); // 지금 주소의 정보
  return (
    <div className="card">
      <h1 className="page-title">404 · 페이지를 찾을 수 없어요</h1>
      <p className="muted">
        <code>{location.pathname}</code>
        는 없는 주소입니다</p>
      <p>
        <button className="btn primary" onClick={() => navigate("/")}>
          홈으로
        </button>
        <button className="btn" onClick={() => navigate(-1)}>뒤로 가기</button>
      </p>
    </div>
  );
}
