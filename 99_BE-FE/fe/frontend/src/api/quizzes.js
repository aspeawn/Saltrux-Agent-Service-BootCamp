import client, { textBody } from './client'
import { getPosts } from './posts'

// 게시글의 퀴즈 목록 (페이징 없음, id 순).
// 돌려주는 값: [{ id, postId, question, answer, createdAt }]
// 주의: 정답(answer)이 함께 온다. 채점 전에는 화면에 보여 주지 않는다.
export function getQuizzes(postId, { signal } = {}) {
  return client.get(`/posts/${postId}/quizzes`, { signal })
}

// AI 로 퀴즈를 새로 만들어 기존 퀴즈 뒤에 추가한다. count 는 1~5 (생략하면 3). 약 7~8초.
// 서버는 이름 없는 정수 하나를 받으므로 JSON 숫자로 보낸다.
// 돌려주는 값: 새로 만든 퀴즈 배열 (목록 조회와 같은 모양)
export function generateQuizzes(postId, count = 3) {
  return client.post(`/posts/${postId}/quizzes`, JSON.stringify(count), {
    headers: { 'Content-Type': 'application/json' },
  })
}

// 채점. 서버는 이름 없는 문자열 하나를 제출 답안으로 받는다 → text/plain. 답안은 2~500자.
// 정답과 똑같으면 바로, 아니면 AI 가 채점한다 (약 3~4초).
// 돌려주는 값: { quizId, correct, feedback, answer(정답), gradeBy("EXACT_MATCH" 또는 모델 이름) }
export function gradeQuiz(quizId, answer) {
  return client.post(`/quizzes/${quizId}/grade`, answer, textBody)
}

// 홈의 "오늘의 추천 퀴즈".
// 기준: 망각 곡선 정렬 순 상위 게시글. 복습 기록이 명세에 없어서 "가장 오래 전에 쓴 글 = 가장 많이 잊었을 글"로 대신한다.
// 서버 정렬이 최신순 고정이라 마지막 페이지부터 거꾸로 보며, 퀴즈가 있는 첫 글을 고른다.
// 요청 수를 줄이려고 최대 maxPosts 개 글까지만 본다.
// 돌려주는 값: { post, quizzes } 또는 null (퀴즈가 있는 글이 없을 때)
export async function getRecommendedQuizzes({ maxPosts = 20, pageSize = 10 } = {}, { signal } = {}) {
  const head = await getPosts({ page: 1, size: 1 }, { signal })
  const totalPages = Math.ceil(head.totalElements / pageSize)
  let checked = 0
  for (let page = totalPages; page >= 1 && checked < maxPosts; page--) {
    const { items } = await getPosts({ page, size: pageSize }, { signal })
    for (const post of [...items].reverse()) {
      if (checked >= maxPosts) break
      checked += 1
      const quizzes = await getQuizzes(post.id, { signal })
      if (quizzes?.length) return { post, quizzes }
    }
  }
  return null
}
