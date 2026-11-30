import { Link, NavLink } from "react-router";

export default function Header() {
  return (
    <header className="header">
      <Link to="/" className="brand">
        📝 React Blog
      </Link>
      <nav className="nav">
        <NavLink to="/" end>
          홈
        </NavLink>
        <NavLink to="/posts">글 목록</NavLink>
      </nav>
    </header>
  );
}
