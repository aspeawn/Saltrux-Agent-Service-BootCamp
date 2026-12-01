import { useState } from 'react'
import { Link } from 'react-router'
import { getRecommendedQuizzes } from '../../api/quizzes'
import { errorText, formatDate } from '../format'
import Icon from '../Icon'
import QuizItem from '../quiz/QuizItem'
import Badge, { CategoryBadge } from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'
import useRequest from '../useRequest'
import styles from './RecommendedQuiz.module.css'

// 오늘의 추천 퀴즈. 가장 오래 전에 쓴 글(= 가장 많이 잊었을 글) 중 퀴즈가 있는 글의 문항을 하나씩 푼다.
export default function RecommendedQuiz() {
  const rec = useRequest('recommended-quiz', (signal) => getRecommendedQuizzes({}, { signal }))
  const [index, setIndex] = useState(0)

  const quizzes = rec.data?.quizzes ?? []
  const current = quizzes[Math.min(index, quizzes.length - 1)]

  return (
    <Card as="section" padding="md" className={styles.card} aria-labelledby="rec-quiz-title">
      <div className={styles.head}>
        <h2 id="rec-quiz-title" className={`${styles.title} headline1 headline1-bold`}>
          <Icon name="quiz" size={20} />
          오늘의 추천 퀴즈
        </h2>
        {quizzes.length ? (
          <Badge tone="brand">
            Q{index + 1} / {quizzes.length}
          </Badge>
        ) : null}
      </div>

      {rec.loading ? (
        <div className={styles.skeleton} aria-hidden>
          <span />
          <span />
          <span />
        </div>
      ) : rec.error ? (
        <div className={styles.message} role="alert">
          <p className="label1-reading">추천 퀴즈를 불러오지 못했습니다. {errorText(rec.error)}</p>
          <Button size="sm" icon="refresh" onClick={rec.reload}>
            다시 시도
          </Button>
        </div>
      ) : !rec.data ? (
        <div className={styles.message}>
          <p className="label1-reading">아직 퀴즈가 있는 글이 없습니다. 요약 및 퀴즈 모음에서 AI 로 퀴즈를 만들어 보세요.</p>
          <Button size="sm" variant="primary" icon="sparkle" to="/quizzes">
            퀴즈 만들러 가기
          </Button>
        </div>
      ) : (
        <>
          <div className={styles.source}>
            <CategoryBadge id={rec.data.post.categoryId} name={rec.data.post.categoryName} />
            <Link to={`/posts/${rec.data.post.id}`} className={`${styles.sourceTitle} label2 label2-bold`}>
              {rec.data.post.title}
            </Link>
            <span className={`${styles.reason} caption1`}>
              {formatDate(rec.data.post.createdAt)}에 쓴 글 · 가장 오래 복습하지 않았을 글부터 골랐어요
            </span>
          </div>

          <ol className={styles.quiz}>
            {/* key 로 문항이 바뀌면 입력·결과를 새로 시작한다 */}
            <QuizItem key={current.id} quiz={current} number={index + 1} compact />
          </ol>

          {quizzes.length > 1 ? (
            <div className={styles.nav}>
              <Button size="sm" variant="ghost" icon="chevronLeft" onClick={() => setIndex((i) => i - 1)} disabled={index === 0}>
                이전 문항
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setIndex((i) => i + 1)} disabled={index >= quizzes.length - 1}>
                다음 문항
                <Icon name="chevronRight" size={16} />
              </Button>
            </div>
          ) : null}
        </>
      )}
    </Card>
  )
}
