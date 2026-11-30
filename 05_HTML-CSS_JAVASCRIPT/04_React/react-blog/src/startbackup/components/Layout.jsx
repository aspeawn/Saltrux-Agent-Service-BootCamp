import { useState } from "react";
import Header from "./Header";
import { Outlet } from "react-router";

export default function Layout() {
  const [count, setCount] = useState(0);
  return (
    <div className="app">
      <Header />
      <main className="main">
        {/* 내부라우트의 페이지가 들어올 자리 */}
        <Outlet />
      </main>
      <footer className="footer">
        React Blog · 데이터: JSONPlaceholder (연습용 가짜 API)
        <button className="btn" onClick={() => setCount(count + 1)}>
          Layout의 state : {count}
        </button>
      </footer>
    </div>
  );
}
