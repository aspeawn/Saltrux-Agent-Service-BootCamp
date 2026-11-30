# SPEC.md — ToDoList 웹 앱

이 문서는 **무엇을 만들지**를 정의한다(완성됐을 때의 모습). 구현 규칙은 [`AGENTS.md`](./AGENTS.md), 만드는 순서와 쉬운 설명은 [`Progress.md`](./Progress.md)를 본다.

> **처음 읽는다면** 이 문서를 위에서부터 읽기보다 `Progress.md`의 Step 순서를 따라가면서, 필요한 부분만 이 문서에서 찾아보는 편이 훨씬 쉽다.

---

## 0. 한눈에 보기

- **무엇**: 할 일 목록 웹 앱 (조회·추가·수정·삭제·완료 토글·필터·상세 페이지)
- **기술**: React 19+, **JavaScript**, Vite, React Router, Zustand, Axios
- **핵심 품질 기준**: 모든 화면에서 **로딩 / 오류 / 404 / 취소**를 빠짐없이 처리
- **서버**: 개발 중에는 json-server mock(`http://localhost:4000`)
- **구조 3줄 요약**: `api/`(서버와 통신) → `stores/`(상태 보관) → `pages/`·`components/`(화면)

## 1. 목적과 범위

### 목표
- 할 일을 조회·추가·수정·삭제·완료 처리하는 SPA를 만든다.
- **로딩 / 오류 / 404 / 취소** 네 가지 상태를 모든 화면에서 일관되게 처리한다.
- React 19+, React Router, Zustand, Axios를 사용한다.

### 범위 밖 (Non-goals)
- 로그인/인증, 사용자별 데이터
- 페이지네이션·무한 스크롤, 검색, 정렬 옵션, 드래그 앤 드롭
- 오프라인 저장(PWA), 다국어(UI는 한국어 고정)
- 자동 재시도, 요청 캐시 라이브러리(React Query 등)
- TypeScript (이 프로젝트는 JavaScript로 작성한다)

## 2. 가정 (변경 가능)

| # | 가정 | 바꾸고 싶다면 |
|---|---|---|
| A1 | **JavaScript + Vite**로 구성한다 (TypeScript 미사용). 타입 검사가 없는 대신 ESLint와 테스트로 안전망을 만든다 | — |
| A2 | 백엔드는 REST API이며 개발 중에는 **json-server mock**(`db.json`, `:4000`)을 쓴다 | 계약(§4)만 유지하면 실제 서버로 교체 가능 |
| A3 | 인증이 없다 | — |
| A4 | `id`는 클라이언트에서 **불투명한 문자열**로 취급한다 (값의 의미를 해석하지 않는다) | — |
| A5 | "취소"는 두 가지를 모두 뜻한다: ① 진행 중인 **요청 취소**, ② 편집 중 **입력 취소** | §8.4, §6.2 |

## 3. 기술 스택

AGENTS.md §2를 따른다. (React 19+, JavaScript, Vite, react-router v7, zustand v5, axios 1.x, Vitest + RTL, ESLint)

환경 변수 (`.env.example`):

```
VITE_API_BASE_URL=http://localhost:4000
```

공용 상수 (`src/constants.js`) — 문자열 오타를 막기 위해 한곳에 모은다.

```js
export const STATUS = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
  CANCELED: 'canceled',
});

export const FILTER = Object.freeze({
  ALL: 'all',
  ACTIVE: 'active',
  COMPLETED: 'completed',
});

export const ERROR_KIND = Object.freeze({
  CANCELED: 'canceled',
  TIMEOUT: 'timeout',
  NETWORK: 'network',
  NOT_FOUND: 'not_found',
  HTTP: 'http',
  UNKNOWN: 'unknown',
});

export const CANCEL_REASON = Object.freeze({
  USER: 'user',       // 사용자가 [요청 취소]를 누름
  UNMOUNT: 'unmount', // 페이지를 떠나며 정리
});
```

## 4. 데이터 모델 & API 계약

### 4.1 데이터의 모양

타입 선언 대신, 데이터가 어떤 모양인지를 아래처럼 정의한다. `src/api/todos.js` 위쪽에 JSDoc `@typedef`로도 적어 둔다(에디터 자동완성용).

```js
// Todo 한 건
{
  id: '1',                 // 문자열
  title: 'React 공부하기',  // 1~100자, 앞뒤 공백 제거 후 비어 있으면 안 됨
  description: '',         // 0~500자, 빈 문자열 허용
  completed: false,        // true | false
}
```

- 추가할 때 보내는 값: `{ title, description? }`
- 수정할 때 보내는 값: `title`, `description`, `completed` 중 바꿀 것만 (예: `{ completed: true }`)

### 4.2 엔드포인트

| 동작 | 메서드·경로 | 요청 본문 | 성공 응답 | 실패 |
|---|---|---|---|---|
| 목록 조회 | `GET /todos` | — | `200` Todo 배열 | 5xx 등 |
| 상세 조회 | `GET /todos/:id` | — | `200` Todo | `404` |
| 추가 | `POST /todos` | `{ title, description? }` | `201` Todo | 4xx/5xx |
| 수정 | `PATCH /todos/:id` | 바꿀 필드 | `200` Todo | `404` |
| 삭제 | `DELETE /todos/:id` | — | `200` 또는 `204` | `404` |

- json-server는 기본값을 채워주지 않으므로, `src/api/todos.js`의 `createTodo`가 `{ title, description: '', completed: false, ...input }` 형태로 본문을 완성해서 보낸다. 실제 백엔드로 바꾸면 이 부분만 정리한다.
- 서버 오류 본문에 `{ "message": string }`이 있으면 사용자 메시지 후보로 쓴다(§9).
- **GET 함수는 모두 `signal`(AbortSignal)을 받는다.** 변경 함수(POST/PATCH/DELETE)는 signal을 받지 않는다.

### 4.3 시드 데이터 (`db.json`)

```json
{
  "todos": [
    { "id": "1", "title": "React 19 공부하기", "description": "", "completed": false },
    { "id": "2", "title": "Zustand 스토어 설계", "description": "status 기반으로 모델링", "completed": true }
  ]
}
```

## 5. 라우팅

데이터 라우터(`createBrowserRouter`)로 `src/router.jsx`에 정의한다.

| 경로 | 화면 | 비고 |
|---|---|---|
| `/` | `/todos`로 리다이렉트 (`replace`) | |
| `/todos` | `TodoListPage` | 쿼리 `?filter=all\|active\|completed` |
| `/todos/:id` | `TodoDetailPage` | |
| `*` | `NotFoundPage` | 헤더(레이아웃)는 유지 |

- 모든 경로는 `RootLayout`(헤더 + `<Outlet />`)을 부모로 둔다.
- 루트 라우트에 `errorElement={<RouteErrorPage />}`를 둔다. 렌더링 중 예외와 라우터가 만든 오류 응답을 처리한다.
  - 오류가 404 라우트 응답이면 404 화면, 그 외는 "문제가 발생했어요" + [홈으로] 링크.
- `?filter=` 값이 허용 목록 밖이면 `all`로 취급한다(404 아님). 필터는 **클라이언트에서** 적용하며 필터 변경은 새 요청을 만들지 않는다.
- 운영 배포 시 정적 호스팅은 모든 경로를 `index.html`로 되돌리는 rewrite가 필요하다(없으면 새로고침 시 서버 404). 개발 서버(Vite)는 기본 지원.

## 6. 화면 명세

### 6.1 목록 페이지 (`/todos`)

구성: 제목, 추가 폼, 필터 탭(전체/진행 중/완료), 목록, 요청 상태 영역.

- **추가 폼**: 제목 입력 + [추가]. 제목은 trim 후 1~100자. 유효하지 않으면 입력란 아래에 검증 메시지를 보여주고 요청하지 않는다. 요청 중에는 [추가]를 `disabled`로 하고 중복 제출을 막는다. 성공하면 입력란을 비우고 목록 끝에 추가한다.
- **항목(TodoItem)**: 체크박스(완료 토글), 제목(상세 링크 `/todos/:id`), [삭제] 버튼. 완료 항목은 제목에 취소선.
- **삭제**: `window.confirm`으로 확인 후 진행한다.
- 목록 조회 상태별 UI는 아래 표를 따른다.

| `listStatus` | 조건 | UI |
|---|---|---|
| `loading` | 아직 한 번도 불러오지 못함 | 스피너 + "불러오는 중…" + **[요청 취소]** 버튼 |
| `loading` | 이미 불러온 적 있음(재조회) | 기존 목록 유지 + 상단에 작은 로딩 표시, 목록에 `aria-busy` |
| `success` | 전체 0건 | 빈 상태 "아직 할 일이 없어요" |
| `success` | 필터 결과 0건 | "해당하는 할 일이 없어요" |
| `error` | 불러온 적 없음 | 오류 메시지 + **[다시 시도]** |
| `error` | 불러온 적 있음 | 기존 목록 유지 + 상단 오류 배너 + [다시 시도] |
| `canceled` | 사용자가 취소함 | "요청을 취소했어요" + **[다시 불러오기]** |
| `idle` | 초기 | `loading`과 동일하게 보이되 곧 fetch가 시작됨 |

### 6.2 상세 페이지 (`/todos/:id`)

- 보기 모드: 제목, 설명, 완료 여부(토글), [수정], [삭제], [목록으로] 링크.
- 수정 모드: 제목/설명 입력 + [저장] + **[취소]**.
  - **[취소]는 요청을 보내지 않고** 입력을 원래 값으로 되돌린 뒤 보기 모드로 돌아간다(입력 취소).
  - [저장] 요청 중에는 [저장]과 [취소] 모두 `disabled`(변경 요청은 취소할 수 없다 — §8.5).
- 삭제 성공 시 `/todos`로 이동한다.
- 조회 상태별 UI:

| `detailStatus` | UI |
|---|---|
| `loading` | 스피너 + "불러오는 중…" + **[요청 취소]** |
| `success` | 보기/수정 모드 |
| `error` (`not_found`) | **"존재하지 않는 할 일이에요"** 화면 + [목록으로]. **URL은 유지**한다 |
| `error` (그 외) | 오류 메시지 + **[다시 시도]** + [목록으로] |
| `canceled` | "요청을 취소했어요" + [다시 불러오기] + [목록으로] |

- `:id`가 바뀌면(이전 id의 데이터를 잠깐이라도 보여주지 않도록) `current`를 비우고 새로 조회한다.

### 6.3 404 페이지 / 오류 페이지

- `NotFoundPage`: "페이지를 찾을 수 없어요" + [홈으로] 링크. 문서 제목 `<title>`도 이에 맞게 설정.
- 상세의 `not_found`는 같은 시각 요소(`NotFoundContent`)를 재사용하되 문구만 "존재하지 않는 할 일"로 바꾼다.

## 7. 상태 관리 (Zustand)

`src/stores/todoStore.js` — 스토어 하나.

스토어가 들고 있는 값(state)과 함수(action)의 모양:

```js
{
  // ── 목록 ──
  todos: [],                  // Todo 배열
  listStatus: STATUS.IDLE,    // STATUS 중 하나
  listError: null,            // ApiError 또는 null
  listLoaded: false,          // 한 번이라도 성공적으로 불러왔는가

  // ── 상세 ──
  current: null,              // Todo 또는 null
  detailStatus: STATUS.IDLE,
  detailError: null,

  // ── 변경(추가/수정/삭제/토글) ──
  pendingIds: [],             // 변경 요청이 진행 중인 todo id들
  isAdding: false,
  mutationError: null,        // 마지막 변경 실패 (배너용)

  // ── 액션 ──
  fetchTodos()                        // 목록 조회
  cancelFetchTodos(reason)            // reason: CANCEL_REASON.USER | UNMOUNT
  fetchTodo(id)                       // 상세 조회
  cancelFetchTodo(reason)
  addTodo(input)                      // 성공하면 true
  updateTodo(id, patch)               // 성공하면 true
  toggleTodo(id)                      // 낙관적 업데이트
  deleteTodo(id)                      // 성공하면 true
  clearMutationError()
}
```

- 필터링된 목록은 저장하지 않는다. 컴포넌트에서 `todos`와 `filter`로 계산한다.
- `todos`와 `current`가 같은 항목을 가리키면 변경 성공 시 **둘 다** 갱신한다.
- 컴포넌트는 셀렉터로 필요한 조각만 구독한다(AGENTS §6.4).

### 7.1 변경 동작

| 동작 | 방식 | 실패 시 |
|---|---|---|
| 추가 | 비관적: 서버 응답 후 목록에 반영, `isAdding`으로 중복 방지 | `mutationError` 설정, 입력값 유지 |
| 수정 | 비관적: 응답 후 반영, `pendingIds`에 id 포함 | `mutationError` 설정, 수정 모드 유지 |
| 삭제 | 비관적: 응답 후 제거 | `mutationError` 설정, 항목 유지 |
| 완료 토글 | **낙관적**: 즉시 뒤집고 요청 | **해당 항목만** 이전 값으로 롤백 + `mutationError` (배열 전체 스냅샷을 되돌리지 않는다 — 다른 항목의 동시 변경을 덮어쓰지 않기 위함) |

> 비관적 = 서버가 "됐다"고 답한 뒤에 화면에 반영. 낙관적 = 일단 화면부터 바꾸고, 서버가 실패하면 되돌림.

- 변경 중인 id는 `pendingIds`에 넣고 `finally`에서 제거한다. 해당 항목의 조작 버튼은 `disabled`.
- **PATCH/DELETE가 `404`면**: 이미 지워진 항목으로 보고 목록(과 `current`)에서 제거하고 "이미 삭제된 할 일이에요" 안내를 보여준다. 상세 페이지에서는 목록으로 이동한다.

## 8. 비동기 상태 처리 — 로딩 / 오류 / 404 / 취소

### 8.1 불변 규칙 (Invariants)

1. **취소는 오류가 아니다.** abort로 끝난 요청은 `error` 상태를 만들지 않는다.
2. **최신 요청 우선.** 같은 종류의 조회를 다시 시작하면 이전 요청을 abort한다.
3. **오래된 요청은 상태를 건드리지 않는다.** 요청이 끝났을 때 자신이 "현재 컨트롤러"가 아니면 아무것도 하지 않고 반환한다.
4. **조회만 취소 대상.** 언마운트 시 abort하는 것은 GET뿐이다. 변경 요청은 끝까지 진행하고 결과를 스토어에 반영한다.
5. **모든 상태에 UI가 있다.** `idle/loading/success/error/canceled` 중 빈 화면이 되는 경우가 없다.
6. React StrictMode의 effect 이중 실행(마운트 → cleanup → 마운트)에서도 올바르게 동작한다.

### 8.2 조회 액션 구현 패턴 (목록)

```js
// todoStore.js 모듈 스코프 — state에 넣지 않는다
// (화면을 다시 그릴 필요가 없는 값이고, 직렬화 대상도 아니기 때문)
let listController = null;

fetchTodos: async () => {
  listController?.abort();                       // 규칙 2: 이전 요청 취소
  const controller = new AbortController();
  listController = controller;
  set({ listStatus: STATUS.LOADING, listError: null });

  try {
    const todos = await todosApi.getTodos(controller.signal);
    if (listController !== controller) return;   // 규칙 3: 이미 밀려난 요청
    set({ todos, listStatus: STATUS.SUCCESS, listLoaded: true });
  } catch (e) {
    if (listController !== controller) return;   // 취소됐거나 더 최신 요청이 있음
    const error = toApiError(e);
    if (error.kind === ERROR_KIND.CANCELED) return;   // 규칙 1
    set({ listStatus: STATUS.ERROR, listError: error });
  } finally {
    if (listController === controller) listController = null;
  }
},

cancelFetchTodos: (reason = CANCEL_REASON.USER) => {
  if (!listController) return;
  listController.abort();
  listController = null;   // 이후 도착하는 취소 오류는 규칙 3으로 무시됨
  const loaded = get().listLoaded;
  set({
    listError: null,
    listStatus: loaded
      ? STATUS.SUCCESS
      : reason === CANCEL_REASON.USER ? STATUS.CANCELED : STATUS.IDLE,
  });
},
```

- 상세(`fetchTodo` / `cancelFetchTodo`)도 **별도의 컨트롤러**(`detailController`)로 같은 패턴을 쓴다. `fetchTodo`는 시작 시 `current?.id !== id`이면 `current`를 `null`로 비운다.
- 취소 의미 정리:
  - `USER` — 사용자가 [요청 취소]를 누름. 불러온 적이 없으면 `canceled`, 있으면 기존 데이터를 유지한 `success`.
  - `UNMOUNT` — 페이지를 떠나며 정리. 상태를 `idle`(또는 `success`)로 돌려 다음 진입 때 "취소됨" 화면이 번쩍이지 않게 한다.

### 8.3 페이지에서의 사용 패턴

```jsx
useEffect(() => {
  fetchTodos();
  return () => cancelFetchTodos(CANCEL_REASON.UNMOUNT);   // cleanup: 화면을 떠날 때 실행
}, [fetchTodos, cancelFetchTodos]);
```

- 스토어 액션은 참조가 안정적이므로 의존성 배열에 넣어도 재실행되지 않는다.
- 상세 페이지는 `[id, fetchTodo, cancelFetchTodo]`를 의존성으로 하여 `id` 변경 시 이전 요청을 취소하고 새로 조회한다.

### 8.4 취소 UX 요약

| 상황 | 동작 |
|---|---|
| 목록/상세 로딩 중 [요청 취소] 클릭 | 요청 abort → `canceled` 화면 + [다시 불러오기] (기존 데이터가 있으면 그대로 유지) |
| 로딩 중 다른 페이지로 이동 | 조용히 abort (오류 UI 없음) |
| 상세에서 `:id`가 바뀜 | 이전 요청 abort 후 새 요청 |
| 수정 모드 [취소] | 요청 없음. 입력만 원복 |
| 취소 후 [다시 불러오기] | 새 요청 시작 (`loading`) |

### 8.5 변경 요청과 취소

- POST/PATCH/DELETE는 사용자가 취소할 수 없고, 언마운트로도 abort하지 않는다. 서버 반영 여부가 불확실해지면 클라이언트 상태가 어긋나기 때문이다.
- 대신 진행 중임을 명확히 보여주고(`disabled`, 항목별 pending 표시) 중복 요청을 막는다.

## 9. Axios와 오류 모델

### 9.1 클라이언트 (`src/api/client.js`)

- `axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL, timeout: 10_000, headers: { 'Content-Type': 'application/json' } })`
- 응답 인터셉터의 에러 핸들러: `(e) => Promise.reject(toApiError(e))`
- 요청별 취소는 axios 설정의 `signal`로 전달한다(`CancelToken` 사용 금지).

### 9.2 `ApiError` (`src/api/errors.js`)

```js
import { ERROR_KIND } from '../constants';

export class ApiError extends Error {
  constructor(kind, message, { status, cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.kind = kind;       // ERROR_KIND 중 하나
    this.status = status;   // HTTP 상태 코드 (있을 때만)
  }
}
```

`toApiError(e)` 매핑:

| 입력 | `kind` | 판별 |
|---|---|---|
| 이미 `ApiError` | 그대로 | `instanceof` |
| 요청 취소 | `CANCELED` | `axios.isCancel(e)` (`code === 'ERR_CANCELED'`) |
| 타임아웃 | `TIMEOUT` | `axios.isAxiosError(e)`, `code === 'ECONNABORTED'` 또는 `'ETIMEDOUT'` |
| 응답 없음 | `NETWORK` | AxiosError, `e.response === undefined` |
| 404 | `NOT_FOUND` | `e.response.status === 404` |
| 그 외 HTTP 오류 | `HTTP` | `status` 보존, 본문 `message`가 있으면 참고 |
| 나머지 | `UNKNOWN` | |

### 9.3 사용자 메시지 (`getErrorMessage`)

| `kind` | 메시지 | 재시도 버튼 |
|---|---|---|
| `CANCELED` | (표시하지 않음) | — |
| `TIMEOUT` | 응답이 너무 오래 걸려요. 잠시 후 다시 시도해 주세요. | 있음 |
| `NETWORK` | 네트워크 연결을 확인해 주세요. | 있음 |
| `NOT_FOUND` | 요청한 항목을 찾을 수 없어요. (상세에서는 §6.2의 전용 화면) | 상황별 |
| `HTTP` 5xx | 서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요. | 있음 |
| `HTTP` 4xx | 서버 메시지가 있으면 그것, 없으면 요청을 처리하지 못했어요. | 상황별 |
| `UNKNOWN` | 알 수 없는 오류가 발생했어요. | 있음 |

### 9.4 404의 세 가지 경우

| 경우 | 처리 |
|---|---|
| 미일치 URL (`/abc`) | `*` 라우트 → `NotFoundPage` |
| 상세 조회 `GET /todos/:id`가 404 | 페이지 안에서 "존재하지 않는 할 일" 화면 (URL 유지) |
| 목록 조회 `GET /todos`가 404 | 일반 오류(엔드포인트/설정 문제). "찾을 수 없음" 화면으로 처리하지 않는다 |

## 10. 비기능 요구

- **접근성**: 로딩 `role="status"`, 오류 `role="alert"`, 로딩 영역 `aria-busy`, 폼 `<label>`, 키보드만으로 모든 조작 가능, 포커스 표시 유지.
- **견고함**: StrictMode에서 이중 호출·중복 요청·레이스 컨디션이 없다.
- **성능**: 필터 변경은 네트워크 요청이 없다. 불필요한 전체 리렌더를 만들지 않도록 셀렉터로 구독.
- **품질 게이트**: ESLint 통과(`react-hooks` 규칙 포함), 테스트 통과, 콘솔 오류/경고 0. (타입 검사가 없으므로 상수 사용과 테스트로 오타·형태 오류를 막는다.)
- **반응형**: 360px 폭에서 가로 스크롤 없이 사용 가능.

## 11. 수용 기준 (Acceptance Criteria)

### 목록
- [ ] **AC-L1** `/todos` 진입 시 목록을 불러와 표시한다.
- [ ] **AC-L2** 제목 입력 후 [추가]하면 목록 끝에 추가되고 입력란이 비워진다. 빈 제목/101자 이상은 요청 없이 검증 메시지.
- [ ] **AC-L3** 체크박스를 누르면 즉시 완료 상태가 바뀌고, 서버 실패 시 해당 항목만 원래대로 되돌아가며 오류 배너가 뜬다.
- [ ] **AC-L4** 삭제는 확인 후 진행되고 성공하면 목록에서 사라진다.
- [ ] **AC-L5** 필터(전체/진행 중/완료)는 URL 쿼리와 동기화되고 새 요청을 만들지 않는다. 잘못된 값은 `all`.

### 로딩
- [ ] **AC-LD1** 최초 조회 중에는 스피너, "불러오는 중…", [요청 취소]가 보인다.
- [ ] **AC-LD2** 재조회 중에는 기존 목록이 유지된다(빈 화면/깜빡임 없음).
- [ ] **AC-LD3** 변경 요청 중인 항목/폼의 버튼은 비활성화되어 중복 요청이 불가능하다.

### 오류
- [ ] **AC-E1** 네트워크 오프라인 → "네트워크 연결을 확인해 주세요." + [다시 시도].
- [ ] **AC-E2** 타임아웃(10초) → 타임아웃 메시지 + [다시 시도].
- [ ] **AC-E3** 5xx → 서버 오류 메시지 + [다시 시도]. [다시 시도]를 누르면 `loading`으로 돌아가 재요청한다.
- [ ] **AC-E4** 이미 데이터가 있는 상태에서 재조회가 실패해도 기존 목록은 유지되고 배너만 표시된다.
- [ ] **AC-E5** 렌더링 중 예외는 `RouteErrorPage`가 받아 앱 전체가 하얗게 죽지 않는다.

### 404
- [ ] **AC-N1** 정의되지 않은 URL(예: `/abc`, `/todos/1/x`)은 헤더가 유지된 404 페이지를 보여준다.
- [ ] **AC-N2** 존재하지 않는 id(`/todos/does-not-exist`)는 URL 유지 상태로 "존재하지 않는 할 일" 화면 + [목록으로].
- [ ] **AC-N3** 목록 `GET /todos`의 404는 404 화면이 아니라 일반 오류 UI다.
- [ ] **AC-N4** 삭제/수정 중 404를 받으면 항목을 목록에서 제거하고 안내한다.

### 취소
- [ ] **AC-C1** 로딩 중 [요청 취소]를 누르면 실제 요청이 abort되고(네트워크 탭에서 canceled) `canceled` 화면 + [다시 불러오기]가 보인다.
- [ ] **AC-C2** 취소는 오류 메시지/오류 배너를 만들지 않는다.
- [ ] **AC-C3** 로딩 중 다른 페이지로 이동해도 오류 UI 없이 조용히 abort된다.
- [ ] **AC-C4** 상세에서 `:id`가 바뀌면 이전 요청이 abort되고, 이전 id의 데이터가 새 id 화면에 잠깐이라도 보이지 않는다.
- [ ] **AC-C5** 느린 이전 요청이 나중에 도착해도 최신 요청의 결과를 덮어쓰지 않는다.
- [ ] **AC-C6** 수정 모드 [취소]는 요청 없이 입력을 원복한다.
- [ ] **AC-C7** StrictMode 개발 환경에서도 AC-C1~C5가 동일하게 성립하고 중복 오류/깜빡임이 없다.

## 12. 구현 순서 (마일스톤)

각 Step의 세부 하위 작업과 쉬운 설명은 [`Progress.md`](./Progress.md)에 있다.

| Step | 내용 | 완료 기준 |
|---|---|---|
| **0** | Vite + React(JavaScript) 스캐폴드, 의존성, 스크립트(`dev/api/lint/test/build`), `db.json`, `.env.example`, 디렉터리 골격 | 빈 앱이 뜨고 모든 스크립트가 통과 |
| **1** | API 레이어: `constants.js`, `errors.js`(`toApiError`, `getErrorMessage`), `client.js`, `todos.js` + 단위 테스트 | `toApiError` 매핑 테스트 통과 |
| **2** | `todoStore`: 조회·취소·stale 처리, 변경 액션(낙관적 토글 포함) + 테스트 | AC-C5, AC-L3 관련 스토어 테스트 통과 |
| **3** | 라우터, `RootLayout`, `NotFoundPage`, `RouteErrorPage` | AC-N1, AC-E5 |
| **4** | `TodoListPage`: 로딩/오류/빈/취소 UI, 추가·토글·삭제·필터 | AC-L*, AC-LD*, AC-E1~E4, AC-C1~C3 |
| **5** | `TodoDetailPage`: 조회·수정·삭제, 404, 취소 | AC-N2, AC-N4, AC-C4, AC-C6 |
| **6** | 마감: 접근성, 반응형, StrictMode 점검, 수동 시나리오(Slow 3G / 오프라인 / 중간 abort) | AC-C7, 전체 AC, AGENTS §9 DoD |

## 13. 열린 항목 (추후 결정)

- 실제 백엔드로 교체할 때의 에러 본문 형식과 인증 방식
- 목록이 커질 경우 페이지네이션/검색
- 취소 버튼을 "N초 이상 걸릴 때만" 노출할지 여부 (현재는 로딩 중 항상 노출)
- 익숙해진 뒤 TypeScript로 옮길지 여부 (옮길 때는 `constants.js`와 `api/` 레이어부터 타입을 붙이는 것이 가장 쉽다)
