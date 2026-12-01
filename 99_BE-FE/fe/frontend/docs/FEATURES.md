# 기능 추가 계획

PLAN.md(1~10단계)는 끝났습니다. 이후에 추가하는 기능은 이 문서에서 관리합니다.
CLAUDE.md 규칙대로 `docs/openapi.json` 에 있는 API 만 씁니다. 필요한 API 가 없으면 아래 "백엔드 요청"에 적고, 그 API 가 생긴 뒤에 화면을 만듭니다.

## 진행 상황

| 단계 | 내용 | 상태 |
| --- | --- | --- |
| B1 | 백엔드: 카테고리 생성 API | 완료 |
| B2 | 백엔드: 요약 저장·조회 API | 완료 |
| B3 | `docs/openapi.json`, `docs/API.md` 갱신 | 완료 |
| F1 | 카테고리 생성 화면 | 완료 |
| F2 | 저장된 요약 화면 | 완료 |

## 기능 목록

| 기능 | 화면 | 필요한 API | 판정 |
| --- | --- | --- | --- |
| 카테고리 생성 | 게시글 목록, 새 게시글 작성 | `POST /api/categories` | 백엔드 필요 |
| 요약 저장과 다시 보기 | 요약 노트 (요약 및 퀴즈 모음도 같은 요약을 씀) | `GET /api/posts/{postId}/summary`, 저장하도록 바뀐 `POST …/summary` | 백엔드 필요 |

## 백엔드 요청

### B1. 카테고리 생성

지금은 `GET /api/categories` 만 있습니다. `Category` 엔티티는 `id` 와 `name`(필수, 50자) 두 필드뿐입니다.

```
POST /api/categories
Content-Type: application/json
{ "name": "알고리즘" }

201 { status, message, data: { id, name } }
400 이름이 비었거나 50자를 넘음
409 같은 이름이 이미 있음   ← 지금 name 에 unique 제약이 없어서 새로 넣어야 함
```

### B2. 요약 저장과 조회

지금은 `POST /api/posts/{postId}/summary` 가 매번 AI 를 부르기만 하고 결과를 저장하지 않습니다.
원하는 동작은 이렇습니다. 요약은 게시글마다 하나만 저장하고, 다시 요약하면 기존 요약을 지우고 마지막 결과만 남깁니다.

```
GET /api/posts/{postId}/summary         저장된 요약 읽기 (AI 를 부르지 않음)
200 { data: { postId, title, summary, createdAt } }
200 { data: null }     아직 요약이 없음
404 POST_NOT_FOUND     게시글이 없음

POST /api/posts/{postId}/summary        AI 로 요약해서 저장 (기존 요약은 교체)
200 { data: { postId, title, summary, createdAt } }   ← createdAt 추가
409 POST_CHANGED_DURING_SUMMARY  요약하는 동안 글이 수정됨 (저장 안 함)
```

- **테이블:** `post_summaries(id, study_post_id UNIQUE, summary TEXT, created_at)`.
- **저장 방식:** 다시 요약하면 기존 행의 요약과 시각을 새 결과로 덮어씁니다.
- **AI 가 실패하면:** 기존 요약을 그대로 둡니다. 지운 다음에 AI 를 부르면 실패했을 때 요약이 사라집니다.
- **게시글을 지우거나 제목·본문을 고치면:** 그 글의 요약을 지웁니다.

### B3. openapi.json 갱신

B1, B2 가 끝나면 `docs/openapi.json` 을 새 스펙으로 바꿉니다. 프론트는 이 파일을 기준으로 작업합니다.

## 프론트 작업 (API 가 생긴 뒤)

### F1. 카테고리 생성

- **`api/categories.js`:** `createCategory(name)` 를 추가합니다. 성공하면 모듈 캐시를 비워서 목록을 다시 불러오게 합니다.
- **`components/CategoryCreate.jsx`:** 작은 인라인 폼(이름 입력 + 추가 버튼)입니다. 빈 이름, 50자 초과, 중복(409)일 때 메시지를 보여 줍니다.
- **게시글 목록:** 카테고리 칩 줄 끝에 "+ 카테고리" 버튼을 둡니다. 만든 뒤에는 그 카테고리로 필터를 바꿉니다(URL `?category=`).
- **새 게시글 작성:** 카테고리 선택 옆에 "새 카테고리" 버튼을 둡니다. 만든 뒤에는 그 카테고리를 바로 선택된 상태로 만듭니다. 이미 입력한 내용은 그대로 둡니다.
- **로그인:** 로그인한 사람만 버튼이 보입니다. 서버가 요청자를 확인하지 않는 것은 PLAN.md 에 적은 기존 문제와 같습니다.

### F2. 저장된 요약

- **`api/summary.js`:** `getSummary(postId)` 를 추가합니다. 서버가 요약이 없으면 `data: null` 을 주므로 그대로 `null` 을 돌려줍니다.
- **수정 화면:** 제목이나 본문을 바꾸면 요약이 지워진다는 것을 저장 버튼 근처에 알려 줍니다(요약이 있는 글만).
- **요약 노트:** 화면에 들어오면 각 글의 저장된 요약을 읽어 바로 보여 줍니다. AI 는 부르지 않습니다.
  - 요약이 없는 글: 지금처럼 "AI 요약" 버튼을 보여 줍니다.
  - 요약이 있는 글: 요약과 생성 시각을 보여 주고, "다시 요약" 버튼을 둡니다.
- **다시 요약:** 누르면 "기존 요약이 새 결과로 바뀝니다" 확인을 거친 뒤 요청합니다. 10~20초 걸리는 동안 기존 요약은 그대로 보여 줍니다.
- **요약 및 퀴즈 모음:** 같은 저장된 요약을 보여 줍니다.
- **요청 수:** 한 페이지에 글이 10개면 요약 조회도 10번 합니다. 많다고 판단되면 게시글 목록 응답에 요약 여부를 넣어 달라고 백엔드에 추가로 요청합니다.

## 정한 것

- 다시 요약하면 기존 요약은 지우고 마지막 결과만 저장한다. (사용자 결정)
- 백엔드(B1~B3)도 이 작업에서 만든다. (사용자 결정)
- 게시글이 수정되면 저장된 요약을 지운다. (사용자 결정) 요약은 제목과 본문으로 만들기 때문에, 둘 중 하나가 실제로 바뀔 때만 지운다. 카테고리나 참고 링크만 바꾸면 남는다.
- 요약이 없을 때 GET 은 200 과 `data: null` 로 답한다. "요약이 없음"은 오류가 아니라 정상 상태이고, 404 는 "게시글이 없음"(`POST_NOT_FOUND`)에만 쓴다. "아직 요약이 없습니다" 같은 문구는 화면이 정한다.
- 요약하는 동안 글이 수정되면 옛 본문의 요약이므로 저장하지 않고 409 `POST_CHANGED_DURING_SUMMARY` 를 돌려준다.
- 카테고리 수정과 삭제는 이번 범위에 넣지 않는다.

## 백엔드 작업 결과 (B1~B3)

- **바꾼 파일 (study-board):** `CategoryController`, `CategoryService`, `CategoryRepository`, `CreateCategoryRequestDTO`(새 파일), `ErrorCode`(`CATEGORY_NAME_DUPLICATE`, `POST_CHANGED_DURING_SUMMARY`), `PostSummary`·`PostSummaryRepository`(새 파일), `PostSummaryService`, `PostSummaryController`, `PostSummaryResponseDTO`(`createdAt`), `StudyPostService`(수정·삭제 시 요약 삭제), `db/init-v2.sql`.
- **DB:** `post_summaries` 테이블을 `ddl_practice_db` 에 만들었다. 앱이 `ddl-auto: validate` 라서 이 테이블이 없으면 서버가 뜨지 않는다.
- **테스트:** `CategoryAndSummaryApiIntegrationTest` 5개를 추가했다. AI 는 목(mock)으로 바꿔서 돌린다. 기존 테스트까지 모두 통과한다.
- **테스트 설정 문제 (기존):** `src/test/resources/application.yaml` 이 MySQL 주소에 H2 드라이버를 쓰고 있어서, 그대로는 모든 테스트가 실패한다. 파일은 건드리지 않았다. 아래처럼 주소를 바꿔서 돌렸다.
  `SPRING_DATASOURCE_URL="jdbc:h2:mem:testdb;MODE=MySQL" SPRING_DATASOURCE_USERNAME=sa SPRING_DATASOURCE_PASSWORD= ./gradlew test`
- **실제 DB 확인:** 카테고리 생성·중복·빈 이름, 요약 없음(null)·없는 글(404), 카테고리만 수정(요약 남음)·제목 수정(요약 삭제), 실제 AI 요약 저장(9.4초)·조회, 요약 있는 글 삭제를 확인했다. 확인용 데이터는 모두 지웠다.

## F1 결과

- **만든 것:** `api/categories.js` 의 `createCategory`·`insertCategory`, `components/CategoryCreate.jsx`(+ css). `PostList`, `PostForm` 에 붙였다.
- **게시글 목록:** 로그인하면 "카테고리 탐색" 오른쪽에 "새 카테고리" 버튼이 보인다. 만들면 그 카테고리로 거르고(`?category=`), 위에 완료 안내를 띄운다.
- **글 작성:** 카테고리 선택 아래에 "새 카테고리" 버튼이 있다. 만들면 바로 선택되고, 이미 쓴 제목·본문은 그대로 남는다. 글 수정 화면에도 같은 폼이 있다(같은 부품).
- **추가로 한 것:** 목록에서 카테고리를 고른 채 "새 게시글 작성"을 누르면 그 카테고리가 미리 선택된다(`/posts/new?category=3`). 로그인으로 갔다가 돌아와도 쿼리가 남는다.
- **검사:** 빈 이름, 50자 초과, 이미 있는 이름(대소문자 무시)은 요청 전에 막는다. 다른 곳에서 먼저 만든 이름은 서버 409 로 막고 같은 문구를 보여 준다.
- **키보드:** 열면 입력 칸에 포커스, Enter 로 추가(바깥 글 작성 폼은 제출되지 않음), Escape 로 닫기, 닫으면 포커스가 버튼으로 돌아온다.
- **목록 순서:** 새 카테고리를 화면 목록에 끼울 때 DB 정렬 규칙(대소문자 무시, 영문이 한글보다 앞)과 같은 순서로 넣는다. 다른 화면은 캐시를 비워 서버에서 새로 받는다.
- **확인:** lint·build 통과. 브라우저에서 로그아웃(버튼 없음)·로그인, 라이트·다크, 모바일 390px(가로 넘침 없음)을 확인했다. 확인용 카테고리는 지웠다.

## F2 결과

- **바꾼 것:** `api/summary.js`(`getSummary` 추가), `components/summary/useSummaries.js`(저장된 요약 읽기 `load` 추가), `SummaryBrief.jsx`(+ css), `pages/Summaries.jsx`, `pages/Quizzes.jsx`, `components/quiz/QuizCard.jsx`, `pages/PostForm.jsx`.
- **요약 노트:** 화면을 열면 보이는 글들의 저장된 요약을 `GET` 으로 읽는다(AI 호출 없음). 읽는 동안 자리 표시를 보여 준다.
  - 요약이 있으면: 요약, 만든 시각("2026.12.01 18:15 요약"), "요약 저장됨" 배지, "다시 요약" 버튼.
  - 요약이 없으면: "아직 요약이 없습니다" 안내와 "AI 요약 만들기" 버튼.
  - 읽기에 실패하면: 안내와 "다시 불러오기" 버튼.
- **다시 요약:** 누르면 "기존 요약을 지우고 새 결과로 바꿉니다" 확인을 한 번 거친다. 기다리는 동안 기존 요약을 흐리게 남겨 두고, AI 가 실패하면 "기존 요약은 그대로 남아 있습니다"라고 알려 준다. 카드 아래에 있던 "재요약 요청" 버튼은 이 버튼으로 합쳤다.
- **요약 및 퀴즈 모음:** 요약은 접혀 있으니 펼칠 때 처음 한 번만 저장된 요약을 읽는다(먼저 떠올려 보게 하려는 설계를 유지).
- **글 수정 화면:** 저장된 요약이 있는 글에서 제목이나 본문을 바꾸면 "저장된 AI 요약이 지워집니다" 안내가 저장 버튼 위에 나온다. 원래대로 되돌리면 사라진다.
- **요약 중에 글이 수정된 경우(409):** 서버의 요약도 지워졌으므로 화면에 들고 있던 요약을 버린다.
- **확인:** lint·build 통과. 브라우저에서 처음 열기(GET 4번, POST 0번), AI 요약 만들기(실제 AI)와 새로고침 후 유지, 다시 요약 확인·취소·교체(실제 AI), 읽기 실패와 다시 불러오기, 퀴즈 화면의 지연 읽기(펼칠 때 1번, 다시 펼쳐도 추가 요청 없음), 수정 화면 안내, 다크·모바일 390px(가로 넘침 없음)을 확인했다.
- **남은 데이터:** 확인 중에 실제 AI 로 만든 1번·2번 글의 요약은 실제 요약이라 그대로 두었다.

