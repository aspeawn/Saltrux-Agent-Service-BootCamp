import { useState } from "react";
import { createPost, deletePost, updatePost } from "./api/posts";

const BASE_URL = "https://jsonplaceholder.typicode.com";
const NEW_POST = { title: "새 글", body: "내용입니다", userId: 1 };
export default function WriteRequests() {
  const [result, setResult] = useState(null);

  async function run(label, request) {
    setResult({ label, loading: true });
    try {
      const data = await request();
      setResult({ label, data });
    } catch (err) {
      setResult({ label, error: err.message });
    }
  }

  const requests = [
    { label: "① axios POST", run: () => createPost(NEW_POST) },
    {
      label: "② fetch POST (헤더 + stringify)",
      run: async () => {
        const res = await fetch(`${BASE_URL}/posts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(NEW_POST),
        });
        if (!res.ok) throw new Error("저장에 실패했습니다");
        return res.json();
      },
    },
    {
      label: "③ fetch POST (헤더 빠뜨림)",
      run: async () => {
        // 서버에서 본문을 JSON으로 인식할 수 없음 headers: { 'Content-Type': 'application/json' }, 이게 빠짐
        const res = await fetch(`${BASE_URL}/posts`, {
          method: "POST",
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(NEW_POST),
        });
        return res.json();
      },
    },
    {
      label: "④ axios PUT /posts/1",
      run: () =>
        updatePost(1, {
          id: 1,
          title: "바꾼 제목",
          body: "바꾼 내용",
          userId: 1,
        }),
    },
    {
      label: "⑤ axios DELETE /posts/1",
      run: () => deletePost(1).then(() => ({})),
    },
  ];

  return (
    <div className="stack">
      <div className="box row">
        {requests.map((request) => (
          <button
            key={request.label}
            className="btn primary"
            onClick={() => run(request.label, request.run)}
          >
            {request.label}
          </button>
        ))}
      </div>

      {result && (
        <div className="box">
          <h3>{result.label} → 서버 응답</h3>
          {result.loading && <p className="hint">요청 중…</p>}
          {result.error && <p className="bad">❌ {result.error}</p>}
          {result.data && (
            <div className="cmd">{JSON.stringify(result.data, null, 2)}</div>
          )}
        </div>
      )}

      <div className="note">
        <h3>👉 확인해 보세요</h3>
        <ul>
          <li>
            ①과 ②의 응답이 같다 — axios는 헤더 · JSON 변환을 알아서 해 준다
          </li>
          <li>
            ③은 응답에 title · body가 없고 id만 온다 — 서버가 본문을 JSON으로
            알아보지 못했다
          </li>
          <li>
            F12 Network 탭에서 ②와 ③을 클릭 → Request Headers의 Content-Type 을
            비교해 보세요
          </li>
        </ul>
      </div>
    </div>
  );
}
