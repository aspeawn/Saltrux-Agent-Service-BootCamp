import { useEffect, useState } from 'react'
import { errorText } from '../format'
import Icon from '../Icon'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import parseSummary from './parseSummary'
import styles from './SummaryBrief.module.css'

// 요청을 보낸 뒤 지난 초를 보여 준다 (요약은 10~20초 걸린다)
function Elapsed({ since }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return <span className={styles.elapsed}>{Math.max(0, Math.floor((now - since) / 1000))}초</span>
}

export function SummaryLines({ summary }) {
  const items = parseSummary(summary)
  // 줄 나누기가 안 되면 받은 그대로 보여 준다
  if (items.length === 0) return <p className={`${styles.raw} body2-reading`}>{summary}</p>
  return (
    <ol className={styles.lines}>
      {items.map((item, i) => (
        <li key={i} className={styles.line}>
          <span className={`${styles.num} caption1 caption1-bold`} aria-hidden>
            {i + 1}
          </span>
          <div className={`${styles.lineText} body2-reading`}>
            {item.label ? <strong className={styles.label}>{item.label}: </strong> : null}
            {item.keywords ? (
              <span className={styles.keywords}>
                {item.keywords.map((k) => (
                  <span key={k} className={`${styles.keyword} caption1 caption1-medium`}>
                    #{k}
                  </span>
                ))}
              </span>
            ) : (
              item.text
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

// entry: { data?: { summary }, loading, error, startedAt }
// 요약을 아직 안 불렀으면 안내와 "요약 보기" 버튼을 보여 준다.
export default function SummaryBrief({ entry, onRequest }) {
  const { data, loading, error, startedAt } = entry ?? {}

  return (
    <div className={styles.brief} aria-busy={loading || undefined}>
      <div className={styles.head}>
        <span className={`${styles.title} label2 label2-bold`}>
          <Icon name="sparkle" size={16} />
          AI 핵심 3줄 브리핑
        </span>
        {loading ? (
          <span className={`${styles.status} caption1`} role="status">
            <span className={styles.spinner} aria-hidden />
            AI 가 요약하는 중 · <Elapsed since={startedAt} />
          </span>
        ) : null}
      </div>

      {data ? (
        <div className={loading ? styles.stale : undefined}>
          <SummaryLines summary={data.summary} />
        </div>
      ) : loading ? (
        <div className={styles.skeleton} aria-hidden>
          <span />
          <span />
          <span />
        </div>
      ) : (
        <div className={styles.idle}>
          <p className={`${styles.idleText} label1-reading`}>
            버튼을 누르면 AI 가 본문을 세 줄로 요약합니다. 부를 때마다 새로 만들며 10~20초 걸립니다.
          </p>
          {!error ? (
            <Button size="sm" variant="primary" icon="sparkle" onClick={onRequest}>
              요약 보기
            </Button>
          ) : null}
        </div>
      )}

      {error && !loading ? (
        <div className={styles.error}>
          <Alert>{errorText(error)}</Alert>
          <Button size="sm" icon="refresh" onClick={onRequest}>
            다시 시도
          </Button>
        </div>
      ) : null}
    </div>
  )
}
