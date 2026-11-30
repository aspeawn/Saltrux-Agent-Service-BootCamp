# AGENTS.md

이 저장소에서 작업하는 모든 AI 코딩 에이전트(Claude Code, Codex, Cursor 등)를 위한 공통 지시 파일이다.

문서 역할은 세 개로 나뉜다.

| 문서 | 역할 |
|---|---|
| [`SPEC.md`](./SPEC.md) | **무엇을 만들지** — 완성됐을 때의 동작·API·수용 기준 (명세) |
| [`Progress.md`](./Progress.md) | **어떤 순서로 만들지** — 신입 개발자용 단계별 설명 + 체크리스트 + 진행 기록 |
| `AGENTS.md` (이 파일) | **어떻게 만들지** — 스택, 코딩 규칙, 작업 방식, 경계 |

---

## 0. 우선순위와 기본 태도

1. 사용자의 직접 지시
2. `SPEC.md` (요구사항·동작의 단일 출처)
3. 이 파일
4. 기존 코드의 관례

- `SPEC.md`와 어긋나는 구현이 필요해 보이면 코드를 먼저 바꾸지 말고, SPEC 변경을 제안하고 합의한 뒤 반영한다.
- 라이브러리 API가 확실하지 않으면 추측하지 않는다. 설치된 버전의 공식 문서나 `node_modules` 안의 소스/README를 확인하고 쓴다.
- 요청 범위를 넘는 리팩터링, 파일 이동, 의존성 추가를 하지 않는다.
- 사용자와의 대화·UI 문구·주석은 한국어, 식별자(변수/함수/파일명)는 영어로 쓴다.

## 1. 프로젝트 요약

ToDoList 웹 앱. 목록 조회·추가·수정·삭제·완료 토글, 상세 페이지, 필터를 제공한다.
핵심 품질 기준은 **로딩 / 오류 / 404 / 취소**를 빠짐없이 처리하는 것이다.

## 2. 기술 스택 (고정)

| 영역 | 선택 | 메모 |
|---|---|---|
| UI | React **19+** (함수 컴포넌트만) | StrictMode 켠 상태로 개발 |
| 언어 | **JavaScript** (ES2022+, ES Modules) | **TypeScript 사용 금지** (`.ts/.tsx`, `tsconfig.json` 추가 금지) |
| 빌드 | Vite | JSX가 들어 있는 파일은 `.jsx` |
| 라우팅 | `react-router` v7 | **`react-router` 패키지 하나만** 사용. `react-router-dom` 설치 금지 |
| 전역 상태 | `zustand` v5 | |
| HTTP | `axios` 1.x | 인스턴스는 `src/api/client.js` 한 곳 |
| 스타일 | CSS Modules (일반 CSS) | UI 라이브러리·CSS-in-JS 추가 금지 |
| 테스트 | Vitest + React Testing Library (+ jsdom) | |
| 코드 검사 | ESLint (`react-hooks` 규칙 포함) | 타입 검사가 없으므로 lint와 테스트가 안전망이다 |
| 패키지 매니저 | npm | 락 파일은 `package-lock.json` |

위 목록 밖의 **런타임 의존성은 추가하지 않는다.** 꼭 필요하면 이유와 함께 먼저 제안한다.
(개발 의존성은 테스트·린트·mock 서버에 필요한 것만 허용한다.)

## 3. 명령어

```bash
npm install
npm run dev         # 개발 서버
npm run api         # mock API (json-server, http://localhost:4000)
npm run lint
npm run test
npm run build
```

스크립트가 아직 없으면 Step 0(Progress.md)에서 만든다.

## 4. 디렉터리 구조

```
src/
  api/
    client.js          # axios 인스턴스 + 응답 인터셉터
    errors.js          # ApiError, toApiError, getErrorMessage
    todos.js           # todo API 함수 (모든 GET은 signal 인자를 받는다)
  stores/
    todoStore.js       # zustand 스토어
  pages/
    TodoListPage.jsx
    TodoDetailPage.jsx
    NotFoundPage.jsx
  components/
    layout/RootLayout.jsx
    layout/RouteErrorPage.jsx
    todo/              # TodoItem, TodoForm, TodoFilter ...
    common/            # Spinner, ErrorMessage, EmptyState ...
  constants.js         # STATUS, FILTER, ERROR_KIND, CANCEL_REASON
  router.jsx
  main.jsx
```

- 테스트 파일은 대상 파일 옆에 `*.test.js` / `*.test.jsx`로 둔다.
- 새 파일은 위 구조를 따른다. 구조를 바꿔야 하면 먼저 제안한다.

## 5. 작업 방식 — 사용자는 신입 개발자다

사용자는 신입 개발자이며 JavaScript와 React를 학습하는 중이다. 속도보다 **이해하면서 따라올 수 있는 것**이 우선이다.

1. 작업 전에 `Progress.md`의 해당 Step과 `SPEC.md`의 해당 섹션·**수용 기준(AC-*)** 을 읽는다.
2. **한 번에 하위 작업 하나**(예: Progress.md의 `4-3`)만 진행한다. 여러 하위 작업을 한꺼번에 하지 않는다.
3. 끝나면 짧게 보고한다.
   - 무엇을 만들었는지(파일 이름 포함)
   - 이번에 처음 나온 개념 1~3개를 쉬운 말로 설명
   - 사용자가 **직접 확인하는 방법**(어떤 화면에서 무엇을 보면 되는지)
4. 새 React/JS 개념이 처음 등장하면 1~2문장으로 풀어 설명한다. 용어는 Progress.md의 용어 사전과 맞춘다.
5. 코드 주석은 "무엇"이 아니라 **"왜"** 를 한국어로 쓴다. 취소, 오래된 요청 무시, 낙관적 업데이트처럼 직관적이지 않은 부분에는 꼭 쓴다. 자명한 코드에는 주석을 달지 않는다.
6. 영리한 축약(중첩 삼항, 길게 이어 붙인 체이닝, 한 줄 `reduce` 등)보다 **읽기 쉬운 코드**를 쓴다.
7. 구현과 함께 테스트를 쓴다. 로딩/오류/404/취소 동작은 테스트 없이 완료로 치지 않는다.
8. 끝내기 전에 `lint`, `test`, `build`를 통과시킨다.
9. **Progress.md를 갱신한다.** 끝낸 하위 작업은 체크(`[x]`)하고 "진행 기록"에 한 줄을 추가한다. SPEC과 다르게 정한 점은 "결정/메모"에 적는다.

## 6. 코딩 규칙

### 6.1 JavaScript 공통
- `var` 금지, 기본은 `const`, 값이 바뀔 때만 `let`. 비교는 `===`.
- 비동기는 `async/await`. `.then()` 체인을 새로 쓰지 않는다.
- 상태값·에러 종류 같은 문자열은 직접 쓰지 않고 `src/constants.js`의 상수(`STATUS.LOADING`, `ERROR_KIND.NOT_FOUND` 등)를 쓴다. 오타를 막기 위함이다. 상수는 `Object.freeze`로 만든다.
- `src/api/*.js`의 함수에는 JSDoc(`@param`, `@returns`)을 단다. 타입 검사는 없지만 에디터 자동완성과 문서 역할을 한다.
- 컴포넌트는 `export default`가 아닌 **named export**로 내보낸다(페이지 포함).
- 파일 이름: 컴포넌트는 `PascalCase.jsx`, 그 외는 `camelCase.js`. 훅은 `useXxx`.
- React 19에서는 `propTypes` 검사가 동작하지 않는다. **PropTypes를 쓰지 않는다.** props의 형태는 컴포넌트 위 주석(JSDoc)으로 적는다.
- `console.log`를 남기지 않는다.

### 6.2 React 19
- 함수 컴포넌트와 훅만 쓴다. 클래스 컴포넌트 금지.
- `ref`는 일반 prop으로 받는다. `forwardRef`를 새로 쓰지 않는다.
- 페이지 제목은 컴포넌트 안에서 `<title>`을 렌더링해 설정한다(React 19 기능).
- 데이터 조회는 **Zustand 스토어 액션**으로 한다. 이 프로젝트에서는 `use()` + Suspense 기반 데이터 로딩, 라우터 `loader`, React 19 form action(`useActionState`)을 쓰지 않는다. (상태 모델을 하나로 통일하기 위함)
- `useEffect`는 외부 시스템과의 동기화에만 쓴다. 조회 요청을 보내는 effect는 **반드시 cleanup에서 취소**한다.
- `useMemo` / `useCallback`을 습관적으로 붙이지 않는다. 필요한 이유가 있을 때만 쓴다.
- 리스트 렌더링의 `key`는 `todo.id`. 인덱스를 key로 쓰지 않는다.

### 6.3 React Router (v7)
- 데이터 라우터(`createBrowserRouter` + `RouterProvider`)를 쓴다. 정확한 import 경로는 설치된 버전의 문서를 확인한다.
- 라우트 정의는 `src/router.jsx` 한 곳에 모은다.
- 미일치 URL은 `path: '*'` 라우트로 404 페이지를 보여준다.
- 렌더링 중 예외는 루트 라우트의 `errorElement`(`RouteErrorPage`)가 받는다.
- 필터 같은 화면 상태는 쿼리스트링(`useSearchParams`)에 둔다. 잘못된 값은 기본값으로 대체한다(404 아님).

### 6.4 Zustand (v5)
- 스토어 생성은 `create((set, get) => ({ ... }))`.
- 컴포넌트에서는 **셀렉터로 필요한 조각만** 구독한다. 스토어 전체를 구조분해하지 않는다.
  ```js
  const todos = useTodoStore((state) => state.todos);
  ```
- 셀렉터가 객체/배열을 새로 만들어 반환하면 `useShallow`(`zustand/react/shallow`)를 쓴다. (v5에서는 무한 리렌더의 원인)
- 파생 데이터(필터링된 목록 등)는 스토어에 저장하지 않고 렌더 단계에서 계산한다.
- `AbortController`는 **스토어 state에 넣지 않고** `todoStore.js`의 모듈 스코프 변수로 둔다.
- 비동기 상태는 `loading` 같은 불리언 여러 개가 아니라 **`status` 하나**(`STATUS.IDLE | LOADING | SUCCESS | ERROR | CANCELED`)로 다룬다.

### 6.5 Axios / API 레이어
- `axios.create`는 `src/api/client.js`에서 한 번만 호출한다. 다른 곳에서 `axios.get(...)` 직접 호출 금지.
- 설정: `baseURL = import.meta.env.VITE_API_BASE_URL`, `timeout = 10_000`.
- 응답 인터셉터가 모든 실패를 **`ApiError`** 로 정규화해서 throw한다. 컴포넌트/스토어는 `AxiosError`를 직접 다루지 않는다.
- `src/api/todos.js`의 **모든 GET 함수는 `signal`(AbortSignal)을 받아 axios 설정에 전달**한다.
- 자동 재시도는 하지 않는다. 재시도는 사용자가 누르는 "다시 시도" 버튼으로만 한다.

### 6.6 비동기 상태 처리 — 반드시 지킬 것
SPEC §8이 상세 규칙이다. 요약:

- **취소(abort)는 오류가 아니다.** 취소된 요청은 에러 UI를 띄우지 않고 `listError`/`detailError`에도 넣지 않는다.
- **오래된 요청이 최신 상태를 덮어쓰지 않는다.** 요청 종료 시 "지금 이 요청이 현재 요청인지"(controller 동일성)를 확인한 뒤에만 state를 바꾼다.
- 같은 종류의 조회를 다시 시작하면 이전 조회를 **먼저 abort** 한다.
- 조회(GET)만 언마운트 시 abort한다. **변경(POST/PATCH/DELETE)은 언마운트로 abort하지 않는다.** 서버 반영 여부가 불확실해져 상태가 어긋나기 때문이다.
- `404`는 맥락에 따라 다르게 다룬다: 미일치 URL → 404 페이지, 상세 조회의 `404` → "존재하지 않는 항목" 화면, 목록 조회의 `404` → 일반 오류(엔드포인트 문제).
- 모든 로딩/오류/빈 상태/취소 상태에는 사용자가 볼 수 있는 UI가 있어야 한다. 빈 화면으로 두지 않는다.

### 6.7 접근성 / UI
- 로딩 표시는 `role="status"`, 오류 메시지는 `role="alert"`.
- 로딩 중인 영역에는 `aria-busy="true"`.
- 버튼은 의미에 맞는 요소(`<button type="button">` 등)로, 폼 컨트롤에는 `<label>`을 연결한다.
- 진행 중인 변경 요청이 있는 항목의 조작 버튼은 `disabled`로 막는다(중복 요청 방지).

## 7. 테스트 규칙

- 네트워크는 `src/api/todos.js`를 `vi.mock`으로 대체한다(추가 라이브러리 없이).
- 반드시 포함할 케이스: `toApiError` 정규화(취소/타임아웃/네트워크/404/기타), 스토어의 stale 요청 무시, 취소 동작, 낙관적 업데이트 롤백, 목록 로딩→성공/오류→재시도, 상세 404, 미일치 라우트 404.
- 테스트는 구현 세부가 아니라 **사용자에게 보이는 결과**(텍스트, role)로 검증한다.

## 8. 경계 (Boundaries)

**항상 한다**
- 변경 전 관련 파일을 읽고, 기존 스타일에 맞춘다.
- 끝내기 전에 `lint` / `test` / `build` 실행.
- 하위 작업이 끝나면 Progress.md 갱신.

**먼저 묻는다**
- 새 의존성 추가, 디렉터리 구조 변경, SPEC과 다른 동작 구현
- API 계약(SPEC §4) 변경

**절대 하지 않는다**
- TypeScript 파일·설정 추가
- `eslint-disable`로 문제를 덮기
- 실패하는 테스트를 삭제/skip 하거나 단언을 약하게 바꿔서 통과시키기
- `.env`, 비밀 값 커밋 (`.env.example`만 커밋)
- 컴포넌트에서 `axios`를 직접 호출하기
- 오류를 `catch`해서 조용히 삼키기 (취소 제외, 그 경우에도 의도를 주석으로 남긴다)

## 9. 완료의 정의 (Definition of Done)

- [ ] 담당한 AC가 모두 충족되고 테스트로 증명됨
- [ ] `npm run lint && npm run test && npm run build` 통과
- [ ] 브라우저 콘솔에 에러/경고 없음 (StrictMode 상태에서)
- [ ] 개발자도구 네트워크 쓰로틀링(Slow 3G)과 오프라인 상태에서 로딩/오류/취소 UI를 직접 확인함 (Progress.md §5 시나리오)
- [ ] Progress.md의 체크박스와 진행 기록이 최신 상태임
- [ ] 작업 요약에 충족/미충족 AC와 가정한 사항을 기록함
