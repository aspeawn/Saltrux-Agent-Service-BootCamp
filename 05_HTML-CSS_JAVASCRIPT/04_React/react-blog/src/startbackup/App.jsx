import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import PostListPage from "./pages/PostListPage";
import PostDetailPage from "./pages/PostDetailPage";
import NotFoundPage from "./pages/NotFoundPage";
import { BrowserRouter, Route, Routes } from "react-router";

// react-router : npm i react-router
// React앱은 페이지가 하나인 (index.html) SAP라서,
// 주소에 따라 컴포넌트를 바꿔끼는 일은 React-Router가 한다.

// BrowserRouter : 주소를 보고 화면을 고르는 역할 (앱 전체를 한번만 감쌈)
// Routes : 안에 있는 Route들 중에서 주소와 맞는 것 하나를 선택
// Route : 주소에 맞게 보여줄 컴포넌트

// Link / NavLink : <a href>대신에 페이지의 주소만 이동시킴 (새로고침 X -> state 유지)
// useNavigation : 코드 형태로 주소를 이동시킴
// useLocation : 현재 주소의 정보를 알 수 있는 객체
// useParams : 주소에서 값 꺼내기 (동적라우팅)
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 중첩 라우팅 */}
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="posts" element={<PostListPage />} />
          {/* 동적 라우팅 */}
          <Route path="posts/:postId" element={<PostDetailPage />} />
          {/* 지정되지 않은 모든 경로의 요청은 NotFoundPage로 이동 */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
