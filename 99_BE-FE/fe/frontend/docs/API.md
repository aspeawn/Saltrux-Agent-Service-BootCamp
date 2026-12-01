# 복습 게시판 RESTAPI 서버 API

- 설명: 복습 게시판 API 명세서
- API 버전: 1.0.0 (OpenAPI 3.1.0)
- 서버: `http://localhost:8080` (Generated server url)
- 기준 문서: [openapi.json](openapi.json). 이 문서는 해당 파일에 있는 내용만 담는다.
- "확인 필요": openapi.json만으로는 확정할 수 없는 항목.

## 인증

openapi.json에는 `securitySchemes`와 `security` 선언이 없다. **인증이 필요하다고 표시된 엔드포인트는 없다.** 이것이 인증이 필요 없다는 뜻인지는 알 수 없으므로, 모든 엔드포인트의 인증 필요 여부를 "확인 필요"로 표시한다.

- 인증 방식: 확인 필요
- `POST /api/auth/login`의 응답 스키마 `MemberAccountResponseDTO`에는 토큰 필드가 없다. 로그인 상태를 유지하는 방법: 확인 필요

## 엔드포인트 목록

| 도메인 | 메서드 | 경로 | 인증 필요 |
|---|---|---|---|
| 회원·인증 | POST | `/api/members` | 확인 필요 |
| 회원·인증 | POST | `/api/auth/login` | 확인 필요 |
| 카테고리 | GET | `/api/categories` | 확인 필요 |
| 카테고리 | POST | `/api/categories` | 없음 |
| 게시글 | GET | `/api/posts` | 확인 필요 |
| 게시글 | POST | `/api/posts` | 확인 필요 |
| 게시글 | GET | `/api/posts/{postId}` | 확인 필요 |
| 게시글 | PATCH | `/api/posts/{postId}` | 확인 필요 |
| 게시글 | DELETE | `/api/posts/{postId}` | 확인 필요 |
| 게시글 | GET | `/api/posts/{postId}/summary` | 없음 |
| 게시글 | POST | `/api/posts/{postId}/summary` | 확인 필요 |
| 댓글 | GET | `/api/posts/{postId}/comments` | 확인 필요 |
| 댓글 | POST | `/api/posts/{postId}/comments` | 확인 필요 |
| 댓글 | PATCH | `/api/comments/{commentId}` | 확인 필요 |
| 댓글 | DELETE | `/api/comments/{commentId}` | 확인 필요 |
| 퀴즈 | GET | `/api/posts/{postId}/quizzes` | 확인 필요 |
| 퀴즈 | POST | `/api/posts/{postId}/quizzes` | 확인 필요 |
| 퀴즈 | POST | `/api/quizzes/{quizId}/grade` | 확인 필요 |

## 공통 사항

- 표의 "필수"와 "선택"은 파라미터와 요청 본문 전체의 `required` 선언을 따른다. 선언이 없으면 "필수 선언 없음"으로 적는다.
- 스키마의 개별 필드에는 `required` 선언이 없다. 요청·응답 필드의 필수 여부와 null 허용 여부: 확인 필요
- 필드와 엔드포인트에 대한 설명(`description`, `summary`)이 없다. 각 값의 의미: 확인 필요
- 모든 엔드포인트에 선언된 응답은 `200`뿐이다. 에러 상태 코드와 에러 응답 모양: 확인 필요
- 응답 본문이 있는 `200` 응답의 미디어 타입은 `*/*`로 선언되어 있다. 실제 `Content-Type`: 확인 필요

## 목록 응답의 페이징

대상: `GET /api/posts`, `GET /api/posts/{postId}/comments`

### 요청

두 엔드포인트는 필수 쿼리 파라미터 `pageable`(`Pageable` 객체)을 선언한다.

| 필드 | 타입 | 제약 |
|---|---|---|
| `page` | integer (int32) | 최소 0 |
| `size` | integer (int32) | 최소 1 |
| `sort` | string[] | 선언 없음 |

- 실제 URL에서 `page`, `size`, `sort`를 개별 파라미터로 보내는지: 확인 필요
- 각 값의 기본값, `size` 최댓값: 확인 필요
- `sort` 문자열의 형식과 정렬 가능한 필드: 확인 필요

### 응답

```text
{
  status: integer,
  message: string,
  data: {
    items: [ ... ],
    page: integer,
    size: integer,
    totalElements: integer
  }
}
```

### `page`의 시작 번호

- 요청의 `page`: 최솟값이 **0**으로 선언되어 있다.
- 응답의 `data.page`: 최솟값이나 설명이 없다. 첫 페이지가 `0`으로 오는지: 확인 필요

### `totalPages`의 위치

- **`totalPages` 필드는 없다.** `data` 안에도, 응답 최상위에도 선언되어 있지 않다.
- 전체 개수로 선언된 필드는 `data.totalElements`(integer, int64)이다.
- 실제 응답에 `totalPages`가 포함되는지: 확인 필요

페이징 필드가 없는 목록: `GET /api/categories`와 `GET /api/posts/{postId}/quizzes`는 `data`가 바로 배열이다. `POST /api/posts/{postId}/quizzes`의 응답도 같은 모양이다.

## 회원·인증

### POST `/api/members`

| 항목 | 내용 |
|---|---|
| 메서드 | POST |
| 경로 | `/api/members` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | 선언 없음 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수<br>`RegisterMemberRequestDTO`<br>`email`: string<br>`nickname`: string<br>`password`: string |
| 응답 필드 (200) | `ApiResponseMemberAccountResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.id`: integer (int64)<br>`data.email`: string<br>`data.nickname`: string<br>`data.joinedAt`: string (date-time)<br>`data.withdrawnAt`: string (date-time) |

### POST `/api/auth/login`

| 항목 | 내용 |
|---|---|
| 메서드 | POST |
| 경로 | `/api/auth/login` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | 선언 없음 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수<br>`LoginMemberRequestDTO`<br>`email`: string<br>`password`: string |
| 응답 필드 (200) | `ApiResponseMemberAccountResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.id`: integer (int64)<br>`data.email`: string<br>`data.nickname`: string<br>`data.joinedAt`: string (date-time)<br>`data.withdrawnAt`: string (date-time) |

## 카테고리

### GET `/api/categories`

| 항목 | 내용 |
|---|---|
| 메서드 | GET |
| 경로 | `/api/categories` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | 선언 없음 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | `ApiResponseListCategoryResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object[]<br>`data[].id`: integer (int64)<br>`data[].name`: string |

### POST `/api/categories`

| 항목 | 내용 |
|---|---|
| 메서드 | POST |
| 경로 | `/api/categories` |
| 인증 필요 | 없음 |
| 경로 파라미터 | 선언 없음 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수<br>`CreateCategoryRequestDTO`<br>`name`: string |
| 응답 필드 (201) | `ApiResponseCategoryResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.id`: integer (int64)<br>`data.name`: string |
| 확인 결과 | 이름 앞뒤 공백은 지우고 저장한다. 1~50자가 아니면 400 `INVALID_INPUT`.<br>같은 이름이 있으면 409 `CATEGORY_NAME_DUPLICATE`. 대소문자는 구분하지 않는다(DB 정렬 규칙). |

## 게시글

### GET `/api/posts`

| 항목 | 내용 |
|---|---|
| 메서드 | GET |
| 경로 | `/api/posts` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | 선언 없음 |
| 쿼리 파라미터 | `pageable`: Pageable object, 필수 ([페이징](#목록-응답의-페이징) 참고)<br>`categoryId`: integer (int64), 선택 |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | `ApiResponsePageResponseDTOPostListItemResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.items`: object[]<br>`data.items[].id`: integer (int64)<br>`data.items[].authorName`: string<br>`data.items[].categoryId`: integer (int64)<br>`data.items[].categoryName`: string<br>`data.items[].title`: string<br>`data.items[].createdAt`: string (date-time)<br>`data.page`: integer (int32)<br>`data.size`: integer (int32)<br>`data.totalElements`: integer (int64) |

### POST `/api/posts`

| 항목 | 내용 |
|---|---|
| 메서드 | POST |
| 경로 | `/api/posts` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | 선언 없음 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수<br>`CreatePostRequestDTO`<br>`title`: string<br>`content`: string<br>`categoryId`: integer (int64)<br>`authorId`: integer (int64)<br>`referenceUrl`: string |
| 응답 필드 (200) | `ApiResponsePostDetailResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.id`: integer (int64)<br>`data.title`: string<br>`data.content`: string<br>`data.author`: object<br>`data.author.id`: integer (int64)<br>`data.author.nickname`: string<br>`data.category`: object<br>`data.category.id`: integer (int64)<br>`data.category.name`: string<br>`data.referenceUrl`: string<br>`data.createdAt`: string (date-time)<br>`data.updatedAt`: string (date-time) |

### GET `/api/posts/{postId}`

| 항목 | 내용 |
|---|---|
| 메서드 | GET |
| 경로 | `/api/posts/{postId}` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | `ApiResponsePostDetailResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.id`: integer (int64)<br>`data.title`: string<br>`data.content`: string<br>`data.author`: object<br>`data.author.id`: integer (int64)<br>`data.author.nickname`: string<br>`data.category`: object<br>`data.category.id`: integer (int64)<br>`data.category.name`: string<br>`data.referenceUrl`: string<br>`data.createdAt`: string (date-time)<br>`data.updatedAt`: string (date-time) |

### PATCH `/api/posts/{postId}`

| 항목 | 내용 |
|---|---|
| 메서드 | PATCH |
| 경로 | `/api/posts/{postId}` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수<br>`UpdatePostRequestDTO`<br>`title`: string<br>`content`: string<br>`categoryId`: integer (int64)<br>`referenceUrl`: string |
| 응답 필드 (200) | `ApiResponsePostDetailResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.id`: integer (int64)<br>`data.title`: string<br>`data.content`: string<br>`data.author`: object<br>`data.author.id`: integer (int64)<br>`data.author.nickname`: string<br>`data.category`: object<br>`data.category.id`: integer (int64)<br>`data.category.name`: string<br>`data.referenceUrl`: string<br>`data.createdAt`: string (date-time)<br>`data.updatedAt`: string (date-time) |

### DELETE `/api/posts/{postId}`

| 항목 | 내용 |
|---|---|
| 메서드 | DELETE |
| 경로 | `/api/posts/{postId}` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | 본문 선언 없음 |

### POST `/api/posts/{postId}/summary`

| 항목 | 내용 |
|---|---|
| 메서드 | POST |
| 경로 | `/api/posts/{postId}/summary` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | `ApiResponsePostSummaryResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.postId`: integer (int64)<br>`data.title`: string<br>`data.summary`: string<br>`data.createdAt`: string (date-time) |
| 확인 결과 | AI 로 요약을 만들어 저장한다. 이미 있으면 새 결과로 바꾼다(글마다 하나).<br>AI 가 실패하면(502) 기존 요약은 그대로 남는다.<br>요약하는 동안 글이 수정되면 저장하지 않고 409 `POST_CHANGED_DURING_SUMMARY`. |

### GET `/api/posts/{postId}/summary`

| 항목 | 내용 |
|---|---|
| 메서드 | GET |
| 경로 | `/api/posts/{postId}/summary` |
| 인증 필요 | 없음 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | `ApiResponsePostSummaryResponseDTO` (POST 와 같음) |
| 확인 결과 | 저장된 요약만 읽는다. AI 를 부르지 않는다.<br>요약이 없으면 200 과 `data: null`. 글이 없으면 404 `POST_NOT_FOUND`.<br>글의 제목이나 본문이 바뀌면 요약은 지워진다(카테고리·참고 링크만 바꾸면 남는다). 글을 지우면 함께 지워진다. |

## 댓글

### GET `/api/posts/{postId}/comments`

| 항목 | 내용 |
|---|---|
| 메서드 | GET |
| 경로 | `/api/posts/{postId}/comments` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | `pageable`: Pageable object, 필수 ([페이징](#목록-응답의-페이징) 참고) |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | `ApiResponsePageResponseDTOCommentResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.items`: object[]<br>`data.items[].id`: integer (int64)<br>`data.items[].postId`: integer (int64)<br>`data.items[].body`: string<br>`data.items[].author`: object<br>`data.items[].author.id`: integer (int64)<br>`data.items[].author.nickname`: string<br>`data.items[].createdAt`: string (date-time)<br>`data.items[].updatedAt`: string (date-time)<br>`data.page`: integer (int32)<br>`data.size`: integer (int32)<br>`data.totalElements`: integer (int64) |

### POST `/api/posts/{postId}/comments`

| 항목 | 내용 |
|---|---|
| 메서드 | POST |
| 경로 | `/api/posts/{postId}/comments` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수<br>`CreateCommentRequestDTO`<br>`authorId`: integer (int64)<br>`body`: string |
| 응답 필드 (200) | `ApiResponseCommentResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.id`: integer (int64)<br>`data.postId`: integer (int64)<br>`data.body`: string<br>`data.author`: object<br>`data.author.id`: integer (int64)<br>`data.author.nickname`: string<br>`data.createdAt`: string (date-time)<br>`data.updatedAt`: string (date-time) |

### PATCH `/api/comments/{commentId}`

| 항목 | 내용 |
|---|---|
| 메서드 | PATCH |
| 경로 | `/api/comments/{commentId}` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `commentId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수<br>필드 이름 없는 단일 값: string<br>값의 의미: 확인 필요 |
| 응답 필드 (200) | `ApiResponseCommentResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.id`: integer (int64)<br>`data.postId`: integer (int64)<br>`data.body`: string<br>`data.author`: object<br>`data.author.id`: integer (int64)<br>`data.author.nickname`: string<br>`data.createdAt`: string (date-time)<br>`data.updatedAt`: string (date-time) |

### DELETE `/api/comments/{commentId}`

| 항목 | 내용 |
|---|---|
| 메서드 | DELETE |
| 경로 | `/api/comments/{commentId}` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `commentId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | 본문 선언 없음 |

## 퀴즈

### GET `/api/posts/{postId}/quizzes`

| 항목 | 내용 |
|---|---|
| 메서드 | GET |
| 경로 | `/api/posts/{postId}/quizzes` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | 선언 없음 |
| 응답 필드 (200) | `ApiResponseListQuizResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object[]<br>`data[].id`: integer (int64)<br>`data[].postId`: integer (int64)<br>`data[].question`: string<br>`data[].answer`: string<br>`data[].createdAt`: string (date-time) |

### POST `/api/posts/{postId}/quizzes`

| 항목 | 내용 |
|---|---|
| 메서드 | POST |
| 경로 | `/api/posts/{postId}/quizzes` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `postId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수 선언 없음<br>필드 이름 없는 단일 값: integer (int32)<br>값의 의미: 확인 필요 |
| 응답 필드 (200) | `ApiResponseListQuizResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object[]<br>`data[].id`: integer (int64)<br>`data[].postId`: integer (int64)<br>`data[].question`: string<br>`data[].answer`: string<br>`data[].createdAt`: string (date-time) |

### POST `/api/quizzes/{quizId}/grade`

| 항목 | 내용 |
|---|---|
| 메서드 | POST |
| 경로 | `/api/quizzes/{quizId}/grade` |
| 인증 필요 | 확인 필요 |
| 경로 파라미터 | `quizId`: integer (int64), 필수 |
| 쿼리 파라미터 | 선언 없음 |
| 요청 본문 | `application/json`, 필수<br>필드 이름 없는 단일 값: string<br>값의 의미: 확인 필요 |
| 응답 필드 (200) | `ApiResponseQuizGradeResponseDTO`<br>`status`: integer (int32)<br>`message`: string<br>`data`: object<br>`data.quizId`: integer (int64)<br>`data.correct`: boolean<br>`data.feedback`: string<br>`data.answer`: string<br>`data.gradeBy`: string |
