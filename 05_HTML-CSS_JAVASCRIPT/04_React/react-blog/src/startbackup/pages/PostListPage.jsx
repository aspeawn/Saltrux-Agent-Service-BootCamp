import { Link } from "react-router"

const DUMMY_POSTS = [
  { id: 1, title: '첫 번째 글' },
  { id: 2, title: '두 번째 글' },
  { id: 3, title: '세 번째 글' },
]

export default function PostListPage() {

  return (
    <>
      <h1 className="page-title">글 목록</h1>
      <ul className="post-list">
        {DUMMY_POSTS.map((post) => (
          <li key={post.id} className="post-item">
            <span className="muted">#{post.id}</span>
            <a href={`/posts/${post.id}`}>{post.title}</a>
          </li>
        ))}
      </ul>
    </>
  )
}
