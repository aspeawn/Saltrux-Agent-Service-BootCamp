// 🎯 미션 12-3. 댓글 등록 — 저장 중에는 버튼 잠그기 (useActionState)
// 📘 문법 — useActionState
//
// 상황: 댓글 등록은 되지만, 1.5초 동안 아무 표시가 없어서 [등록]을 여러 번 누르게 된다.
//       결과도 콘솔에만 찍히고, 빈 댓글도 그대로 보내진다
// 목표: useActionState로 "등록 중" 표시 · 버튼 잠금 · 결과와 오류 메시지를 붙인다
//
// 순서
//   1. import에 useActionState 를 추가하고, Mission 안에서 submit 함수를 감싼다
//        돌려받는 세 값: state(결과), formAction(form에 넘길 함수), isPending(실행 중인지)
//        처음 state는 { error: null, message: null } 로
//   2. submit 함수를 고친다
//        - 매개변수가 바뀐다: 첫 번째는 "이전 state", FormData는 두 번째
//        - 빈 댓글이면 요청하지 말고 오류 메시지가 담긴 새 state를 return
//        - 성공하면 "등록됨" 메시지 + 응답 상태 코드가 담긴 새 state를 return
//        - 실패하면(try / catch) 오류 메시지가 담긴 새 state를 return
//   3. <form action> 에 submit 대신 formAction 을 넘긴다
//      버튼은 isPending 동안 disabled, 글자는 '등록 중…'
//   4. TODO 4 자리에 state의 오류 · 결과 메시지를 보여 준다
//   5. (도전) 빈 댓글 오류일 때 입력칸이 비워지지 않게 한다 → 입력값을 state로 돌려보내고 defaultValue로
//
// ✅ 확인: [등록]을 누르면 1.5초 동안 "등록 중…"으로 잠기고, 끝나면 "등록됨 (201)" 이 보인다. 빈 댓글은 오류 메시지
// 📖 막히면: 12-3 예제
import axios from "axios";
import { useActionState } from "react";

const BASE_URL = "https://jsonplaceholder.typicode.com";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const initialState = { error: null, message: null };

async function submit(prevState, formData) {
  const body = formData.get("body").trim();

  if (!body) {
    return { ...prevState, error: "댓글을 입력하세요", message: null };
  }
  try {
    await wait(1500); // 느린 인터넷 흉내
    const response = await axios.post(`${BASE_URL}/comments`, {
      postId: 1,
      name: "익명",
      body,
    });
    return {
      ...prevState,
      error: null,
      message: `등록됨 (${response.status})`,
    };
  } catch (err) {
    return {
      ...prevState,
      error: `등록에 실패했습니다: ${err.message}`,
      message: null,
    };
  }
}

export default function Mission() {
  // TODO 1
  const [state, formAction, isPending] = useActionState(submit, initialState);

  return (
    <div>
      <h3>💬 댓글 달기</h3>
      <form action={formAction}>
        <textarea name="body" placeholder="댓글" />
        <p>
          <button disabled={isPending}>
            {isPending ? "등록 중..." : "등록"}
          </button>
        </p>
      </form>
      {/* TODO 4. 결과 · 오류 메시지 */}
      {state.error && <p className="bad">{state.error}</p>}
      {state.message && <p className="good">{state.message}</p>}
    </div>
  );
}
