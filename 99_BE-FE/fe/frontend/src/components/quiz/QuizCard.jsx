import { useId, useState } from 'react'
import { Link } from 'react-router'
import { generateQuizzes, getQuizzes } from '../../api/quizzes'
import { errorText, formatRelative } from '../format'
import Icon from '../Icon'
import SummaryBrief from '../summary/SummaryBrief'
import Alert from '../ui/Alert'
import Badge, { CategoryBadge } from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'
import useRequest from '../useRequest'
import QuizItem from './QuizItem'
import shuffle from './shuffle'
import styles from './QuizCard.module.css'

const COUNTS = [1, 2, 3, 4, 5]

// 퀴즈 생성 (AI, 7~8초). 만든 문항은 기존 문항 뒤에 붙는다.
function Generator({ postId, hasQuizzes, onCreated }) {
  const id = useId()
  const [count, setCount] = useState(3)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  async function handleGenerate() {
    setGenerating(true)
    setError('')
    try {
      const created = await generateQuizzes(postId, count)
      onCreated(created ?? [])
    } catch (err) {
      setError(errorText(err))
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className={styles.generator}>
      <div className={styles.generatorRow}>
        <label htmlFor={id} className={`${styles.generatorLabel} label2`}>
          {hasQuizzes ? 'AI 로 문항 더 만들기' : 'AI 로 퀴즈 만들기'}
        </label>
        <select
          id={id}
          className={`${styles.countSelect} label2`}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          disabled={generating}
        >
          {COUNTS.map((n) => (
            <option key={n} value={n}>
              {n}문항
            </option>
          ))}
        </select>
        <Button size="sm" variant={hasQuizzes ? 'secondary' : 'primary'} icon="sparkle" onClick={handleGenerate} loading={generating}>
          {generating ? '만드는 중 (7~8초)' : '생성'}
        </Button>
      </div>
      {error ? <Alert>{error}</Alert> : null}
    </div>
  )
}

export default function QuizCard({ post, summaryEntry, onRequestSummary, onLoadSummary, shuffleSeed }) {
  const summaryId = useId()
  const [summaryOpen, setSummaryOpen] = useState(false)
  const quizzes = useRequest(`quizzes:${post.id}`, (signal) => getQuizzes(post.id, { signal }))

  const list = quizzes.data ?? []
  const ordered = shuffleSeed ? shuffle(list, shuffleSeed + post.id) : list

  return (
    <li>
      <Card as="article" padding="none" className={styles.card}>
        <div className={styles.inner}>
          {/* 메타 */}
          <div className={styles.meta}>
            <CategoryBadge id={post.categoryId} name={post.categoryName} />
            {quizzes.data ? (
              <Badge tone={list.length ? 'brand' : 'neutral'}>{list.length ? `퀴즈 ${list.length}문항` : '퀴즈 없음'}</Badge>
            ) : null}
            <span className={`${styles.time} caption1`}>
              등록: {formatRelative(post.createdAt)}
            </span>
          </div>
          <h2 className={`${styles.title} heading2 heading2-bold`}>
            <Link to={`/posts/${post.id}`}>{post.title}</Link>
          </h2>

          {/* 요약 (접기·펼치기) */}
          <div className={styles.summary}>
            <button
              type="button"
              className={`${styles.summaryToggle} label1 label1-bold`}
              aria-expanded={summaryOpen}
              aria-controls={summaryId}
              onClick={() => {
                if (!summaryOpen) onLoadSummary() // 이미 읽었으면 다시 부르지 않는다
                setSummaryOpen(!summaryOpen)
              }}
            >
              <Icon name="sparkle" size={16} />
              AI 핵심 요약
              <span className={`${styles.summaryHint} caption1`}>{summaryOpen ? '' : '(펼치기 전에 먼저 떠올려 보세요)'}</span>
              <Icon name="chevronDown" size={18} className={`${styles.chevron} ${summaryOpen ? styles.open : ''}`} />
            </button>
            {summaryOpen ? (
              <div id={summaryId} className={styles.summaryBody}>
                <SummaryBrief
                  entry={summaryEntry}
                  onRequest={onRequestSummary}
                  onReload={() => onLoadSummary({ force: true })}
                />
              </div>
            ) : null}
          </div>

          {/* 퀴즈 */}
          {quizzes.error ? (
            <div className={styles.quizError}>
              <Alert>퀴즈를 불러오지 못했습니다. {errorText(quizzes.error)}</Alert>
              <Button size="sm" icon="refresh" onClick={quizzes.reload}>
                다시 시도
              </Button>
            </div>
          ) : quizzes.loading ? (
            <p className={`${styles.muted} label2`} role="status">
              퀴즈를 불러오는 중입니다…
            </p>
          ) : (
            <>
              {list.length ? (
                <ol className={styles.quizzes}>
                  {ordered.map((q, i) => (
                    <QuizItem key={q.id} quiz={q} number={i + 1} />
                  ))}
                </ol>
              ) : (
                <p className={`${styles.empty} label1-reading`}>아직 이 글의 퀴즈가 없습니다. 아래에서 AI 로 만들어 보세요.</p>
              )}
              <Generator
                postId={post.id}
                hasQuizzes={list.length > 0}
                onCreated={(created) => quizzes.setData((d) => [...(d ?? []), ...created])}
              />
            </>
          )}
        </div>
      </Card>
    </li>
  )
}
