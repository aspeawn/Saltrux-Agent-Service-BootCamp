import { useId, useState } from 'react'
import { gradeQuiz } from '../../api/quizzes'
import { errorText } from '../format'
import Icon from '../Icon'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import styles from './QuizItem.module.css'

// 단답형 문항 하나. 답을 내기 전에는 정답을 보여 주지 않는다.
// 채점 결과와 입력한 답은 이 문항의 화면 상태다 (저장되지 않는다).
// compact: 좁은 칸(홈 사이드 등)에서는 입력과 버튼을 세로로 쌓는다
export default function QuizItem({ quiz, number, compact = false }) {
  const id = useId()
  const [answer, setAnswer] = useState('')
  const [grading, setGrading] = useState(false)
  const [result, setResult] = useState(null) // { correct, feedback, answer, gradeBy, submitted }
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const text = answer.trim()
    // 서버 규칙: 2~500자
    if (text.length < 2) {
      setError('답을 두 글자 이상 입력해 주세요.')
      return
    }
    if (text.length > 500) {
      setError('답은 500자까지 쓸 수 있습니다.')
      return
    }
    setGrading(true)
    setError('')
    try {
      const data = await gradeQuiz(quiz.id, text)
      setResult({ ...data, submitted: text })
    } catch (err) {
      setError(errorText(err))
    } finally {
      setGrading(false)
    }
  }

  function retry() {
    setResult(null)
    setAnswer('')
    setError('')
  }

  const exact = result?.gradeBy === 'EXACT_MATCH'

  return (
    <li className={`${styles.item} ${compact ? styles.compact : ''} ${result ? (result.correct ? styles.correct : styles.wrong) : ''}`}>
      <div className={styles.head}>
        <span className={`${styles.number} caption1 caption1-bold`}>Q{number}</span>
        <div className={styles.headText}>
          <span className={`${styles.type} caption1 caption1-bold`}>단답형 인출 퀴즈</span>
          <p id={`${id}-q`} className={`${styles.question} body1 body1-bold`}>
            {quiz.question}
          </p>
        </div>
      </div>

      {result ? (
        <>
          <div className={styles.submitted}>
            <span className={`${styles.submittedText} body2`}>
              제출 답안: <strong>{result.submitted}</strong>
            </span>
            <Icon name={result.correct ? 'check' : 'close'} size={18} className={styles.submittedIcon} />
            <Button size="sm" variant="ghost" icon="refresh" onClick={retry}>
              다시 풀기
            </Button>
          </div>
          <div className={styles.result} role="status">
            <p className={`${styles.resultTitle} label1 label1-bold`}>
              <Icon name={result.correct ? 'check' : 'alert'} size={16} />
              {result.correct ? '정답입니다' : '오답입니다'}
              <span className={`${styles.gradeBy} caption1`}>
                {exact ? '정답과 정확히 일치' : `AI 채점 · ${result.gradeBy}`}
              </span>
            </p>
            {!exact ? <p className={`${styles.feedback} label1-reading`}>{result.feedback}</p> : null}
            {!result.correct ? (
              <p className={`${styles.answer} label1-reading`}>
                정답: <strong>{result.answer}</strong>
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <label htmlFor={`${id}-a`} className="sr-only">
            Q{number} 답 입력
          </label>
          <input
            id={`${id}-a`}
            className={`${styles.input} body2`}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value)
              if (error) setError('')
            }}
            placeholder="용어나 핵심 개념을 떠올려 입력하세요"
            aria-describedby={`${id}-q`}
            aria-invalid={error ? true : undefined}
            autoComplete="off"
            disabled={grading}
          />
          <Button type="submit" variant="primary" loading={grading}>
            {grading ? '채점 중' : '채점하기'}
          </Button>
        </form>
      )}

      {error ? <Alert>{error}</Alert> : null}
    </li>
  )
}
