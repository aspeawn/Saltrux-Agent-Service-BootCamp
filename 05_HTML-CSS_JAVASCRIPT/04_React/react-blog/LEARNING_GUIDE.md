# React Blog 핵심 개념 학습 가이드

이 문서는 현재 React Blog의 코드를 읽고 조금씩 직접 수정하며, 다른 React 프로젝트에도 적용할 수 있는 개념을 익히기 위한 안내서다. 코드를 외우기보다 **화면 동작 → 데이터 흐름 → 상태 변화 → 검증** 순서로 따라가 본다.

## 1. 먼저 전체 데이터 흐름 보기

게시글 목록 화면은 다음 흐름으로 동작한다.

```text
/posts URL
  -> App.jsx 라우트 선택
  -> PostListPage 렌더링
  -> Zustand loadPosts 실행
  -> posts.js의 getPosts 호출
  -> client.js의 Axios 인스턴스로 API 요청
  -> 응답 데이터 검증
  -> Zustand 상태 갱신
  -> PostListPage가 새 상태를 읽고 다시 렌더링
```

작성자 화면도 같은 패턴을 사용하지만 프로필과 게시글 요청을 따로 관리한다.

```text
/authors/1
  -> AuthorPage에서 userId 추출
  -> loadAuthor(1) + loadAuthorPosts(1)
  -> GET /users/1 + GET /users/1/posts
  -> 프로필과 게시글 상태를 각각 화면에 표시
```

먼저 다음 파일을 위 순서대로 읽어 보면 화면과 서버 데이터 사이의 책임 경계를 파악하기 쉽다.

- 앱 시작: [main.jsx](./src/main.jsx)
- 라우트와 공통 레이아웃: [App.jsx](./src/start/App.jsx), [Layout.jsx](./src/start/components/Layout.jsx)
- 게시글 화면: [PostListPage.jsx](./src/start/pages/PostListPage.jsx)
- 전역 데이터 상태: [useBlogStore.js](./src/start/store/useBlogStore.js)
- API 모듈과 클라이언트: [posts.js](./src/start/api/posts.js), [authors.js](./src/start/api/authors.js), [client.js](./src/start/api/client.js)

## 2. React 앱 시작, 컴포넌트, JSX

`main.jsx`는 HTML의 `#root` 요소에 React 앱을 연결한다. `<App />`부터 시작해 컴포넌트들이 화면을 구성한다. 컴포넌트는 입력(Props)과 현재 상태를 바탕으로 JSX를 반환하는 UI의 단위다.

- `App`은 URL에 맞는 페이지를 선택한다.
- `Layout`은 헤더, 본문 영역, 푸터를 공통으로 유지한다.
- `PostListPage`와 `AuthorPage`는 각 화면의 데이터와 UI 상태를 표현한다.
- JSX 안의 `{조건 && <화면 />}`은 조건이 맞을 때만 UI를 보여주는 렌더링 방식이다.
- `map()`으로 목록을 만들 때 `key={post.id}`를 사용해 React가 항목을 식별하도록 한다.

`main.jsx`의 `<StrictMode>`는 개발 중 일부 렌더링과 Effect를 추가로 실행해 부작용을 찾는 데 도움을 준다. 개발자 도구에서 요청이 두 번 시작되거나 첫 요청이 취소된 것처럼 보여도, 항상 프로덕션 버그라고 단정하지 말고 Effect의 시작과 정리 동작을 함께 확인한다.

## 3. 라우팅과 URL 파라미터

React Router는 전체 문서를 새로고침하지 않고 URL에 맞는 화면을 교체하는 SPA 내비게이션을 제공한다.

- `Route`는 `/posts/:postId`처럼 URL과 페이지를 연결한다.
- `useParams()`는 `postId`, `userId` 같은 경로 파라미터를 꺼낸다. 값은 URL에서 오므로 우선 문자열로 다뤄야 한다.
- `parsePositiveId()`는 ID가 양의 정수인지 검증하고, 유효하지 않은 URL에서는 API를 호출하지 않도록 한다.
- `Link`는 앱 내부에서 이동할 때 사용한다. 일반 `<a href>`를 내부 이동에 사용하면 브라우저가 문서를 다시 불러올 수 있다.
- `Layout`의 `<Outlet />`은 선택된 하위 페이지가 공통 레이아웃의 어느 위치에 들어갈지 지정한다.

확인할 파일: [App.jsx](./src/start/App.jsx), [PostDetailPage.jsx](./src/start/pages/PostDetailPage.jsx), [AuthorPage.jsx](./src/start/pages/AuthorPage.jsx).

## 4. 서버 상태와 화면 상태 구분하기

모든 상태를 전역 저장소에 넣을 필요는 없다. **여러 화면에서 공유할 서버 데이터**는 Zustand에 두고, **현재 화면에서만 쓰는 UI 상태**는 React의 `useState`로 둔다.

| 상태 | 이 프로젝트의 예 | 위치 |
|---|---|---|
| 여러 화면이 사용하는 서버 데이터 | 게시글, 게시글 상세, 작성자, 작성자별 게시글 | Zustand |
| 현재 화면의 선택 상태 | 현재 게시글 목록 페이지 번호 | `PostListPage`의 `useState` |
| 요청 수명 주기에 필요한 참조 | 현재 화면의 `AbortController` | `useRef` |

`useBlogStore((state) => state.posts)`처럼 selector를 사용하면 컴포넌트가 필요한 상태를 구독한다. 데이터와 요청 상태를 별도 리소스별로 관리해야 목록 로딩이 작성자 프로필을 덮어쓰는 문제를 막을 수 있다.

## 5. 비동기 요청의 상태와 오류 구분

이 프로젝트의 요청은 기본적으로 `idle → loading → success` 또는 `idle → loading → error` 흐름을 따른다. 없는 리소스는 `notFound`로 구분한다.

| 상태 | 의미 | 사용자 화면 |
|---|---|---|
| `idle` | 아직 요청하지 않음 | 초기 화면 또는 로딩 진입 |
| `loading` | 요청 진행 중 | 로딩 안내 |
| `success` | 요청 성공 | 실제 데이터 |
| `success` + 빈 배열 | 정상적으로 데이터가 없음 | 빈 목록 안내 |
| `error` | 네트워크/서버 등 복구 가능한 실패 | 오류 안내와 재시도 |
| `notFound` | 잘못된 ID 또는 없는 리소스 | 404 안내 |

빈 배열은 오류가 아니다. 또 JSONPlaceholder는 존재하지 않는 단건 ID에 HTTP 200과 `{}`를 돌려줄 수 있으므로, `responseValidation.js`에서 응답 ID와 필수 필드를 확인해 실제 404와 구분한다.

요청 오류를 사용자 메시지로 바꾸는 규칙은 [errors.js](./src/start/api/errors.js), 응답 검증은 [responseValidation.js](./src/start/api/responseValidation.js)에 있다.

## 6. API 모듈과 Axios 클라이언트

화면 컴포넌트가 서버 URL이나 Axios를 직접 알지 않도록 역할을 나눈다.

- [client.js](./src/start/api/client.js): Axios 인스턴스와 서버 `baseURL`의 단일 선언 지점
- [posts.js](./src/start/api/posts.js), [authors.js](./src/start/api/authors.js): 리소스별 API 경로와 응답 검증 호출
- 페이지 컴포넌트: 데이터를 어떻게 보여줄지만 담당

예를 들어 `getPosts()`는 `"/posts"` 같은 상대 경로만 사용한다. 서버 주소를 한 파일에 모으면 주소 변경, 공통 헤더, 타임아웃 같은 API 설정을 한 곳에서 관리하기 쉽다.

## 7. `useEffect`, 요청 취소, 오래된 응답

화면이 나타날 때 요청을 시작하는 것은 렌더링 자체가 아니라 Effect의 역할이다. `PostListPage`는 `useEffect`에서 컨트롤러를 만들고 요청을 시작한 다음, 화면이 사라질 때 정리 함수에서 `abort()`를 호출한다.

```text
화면 마운트
  -> new AbortController()
  -> controller.signal을 Zustand 액션과 Axios까지 전달
화면 언마운트 또는 이동
  -> controller.abort()
  -> 더 이상 필요하지 않은 요청 취소
```

취소와 일반 실패를 구분하는 것도 중요하다. 취소는 사용자가 화면을 이동한 결과일 수 있으므로 오류 안내로 표시하지 않는다. 요청 취소 직전에 응답이 도착하는 경쟁 상황은 Zustand의 요청 순번 검사로 오래된 응답이 최신 상태를 덮어쓰지 못하게 한다.

확인할 곳: [PostListPage.jsx](./src/start/pages/PostListPage.jsx)의 `useEffect`, `AbortController`, [useBlogStore.js](./src/start/store/useBlogStore.js)의 요청 순번과 취소 검사.

## 8. 클라이언트 페이지네이션

현재 `/posts`는 `GET /posts`의 게시글을 가져온 뒤 브라우저에서 15개씩 잘라 보여준다. 서버 페이지네이션처럼 매 페이지마다 서버에 다시 요청하는 방식과 구분해야 한다.

- `PAGE_SIZE`: 페이지당 항목 수
- `Math.ceil(전체 개수 / PAGE_SIZE)`: 전체 페이지 수
- `slice((페이지 - 1) * PAGE_SIZE, 페이지 * PAGE_SIZE)`: 현재 페이지의 항목 범위
- `displayedPage`: 목록 개수가 바뀌어 현재 페이지가 범위를 벗어날 때 화면상 페이지를 마지막 페이지 이내로 제한
- 첫 페이지에서는 이전, 마지막 페이지에서는 다음 버튼을 비활성화

게시글 100개와 페이지 크기 15라면 7페이지가 생기며 마지막 페이지에는 10개만 표시된다. 데이터가 훨씬 커지면 전체를 먼저 가져오는 클라이언트 페이지네이션이 적절하지 않을 수 있으므로, 서버가 제공하는 페이지/커서 기반 API를 검토한다.

## 9. 접근성 및 반응형 스타일

화면은 모양뿐 아니라 키보드와 보조 기술로도 사용할 수 있어야 한다.

- `<nav aria-label="게시글 페이지 이동">`은 페이지 이동 영역의 목적을 알려준다.
- 비활성 경계 버튼은 실제 `disabled` 속성을 가져야 한다.
- `aria-live="polite"`는 페이지 번호가 바뀐 사실을 보조 기술에 알린다.
- `:focus-visible`은 키보드 포커스 위치를 눈에 띄게 한다.
- CSS 미디어 쿼리는 좁은 화면에서 헤더와 목록을 재배치한다.

확인할 파일: [index.css](./src/index.css), 페이지 컴포넌트의 `aria-label`, `aria-labelledby`, `aria-live`.

## 10. 테스트, 린트, 빌드

- `npm test`: Vitest 테스트를 실행한다. API나 Zustand 상태 흐름의 회귀를 확인한다.
- `npm run lint`: 코드 규칙과 잠재적인 오류를 확인한다. 경고가 있으면 새 경고인지 기존 경고인지 구분한다.
- `npm run build`: Vite가 브라우저용 정적 파일을 만들 수 있는지 확인한다.
- 브라우저 확인: 실제 데이터, 클릭 이동, 오류/빈 상태, 페이지 경계 같은 사용자의 흐름을 검증한다.

테스트는 현재 API 응답 검증과 목록 상태의 일부를 다룬다. 새 기능을 추가할 때 테스트가 무엇을 보호하는지 확인하고, 테스트가 없다는 이유로 동작을 검증하지 않은 채 완료로 처리하지 않는다.

## 11. 직접 해보며 익히기

아래 연습은 한 번에 하나씩 바꾸고, 브라우저와 테스트 결과를 관찰한다.

1. `PAGE_SIZE`를 10으로 바꾸고 전체 페이지 수, 2페이지의 첫 게시글, 마지막 페이지 항목 수를 계산해 본다.
2. 페이지 크기를 15로 되돌리고 첫 페이지/마지막 페이지에서 버튼이 비활성화되는 이유를 JSX 조건과 연결해 설명한다.
3. 게시글 링크를 눌러 `/posts/:postId`로 이동하고, 상세 화면에서 `userId`가 작성자 링크에 어떻게 사용되는지 추적한다.
4. `/authors/1`을 열어 프로필과 게시글이 각각 어떤 API 함수 및 Zustand 상태를 사용하는지 그려 본다.
5. 잘못된 ID와 네트워크 실패를 각각 발생시켜 404와 재시도 오류가 어떻게 다른지 확인한다.
6. 화면을 빠르게 이동하며 요청 취소와 오래된 응답 방지 로직을 코드에서 찾아본다.
7. 기능을 수정하기 전에 완료 조건을 한 문장으로 정하고, 변경 후 테스트·브라우저·빌드 중 무엇으로 증명할지 결정한다.

## 12. 다른 프로젝트에도 적용할 사고 순서

새 기능을 바이브 코딩으로 구현할 때도 다음 질문을 순서대로 생각하면 결과를 이해하고 검토하기 쉽다.

1. 사용자가 무엇을 보고 어떤 행동을 하는가?
2. 데이터는 어디서 오며 요청/응답의 모양은 무엇인가?
3. 로딩, 성공, 빈 값, 오류, 없는 데이터는 각각 어떻게 보이는가?
4. 이 상태는 여러 화면이 공유하는가, 현재 화면에만 필요한가?
5. 화면 이동이나 반복 요청에서 취소와 오래된 응답 문제는 없는가?
6. 무엇을 직접 테스트해야 완료라고 말할 수 있는가?

AI가 코드를 작성했더라도 데이터 흐름을 직접 따라가고, 작게 수정하고, 실패 상태를 확인하고, 테스트 결과를 읽는 과정이 학습의 핵심이다.
