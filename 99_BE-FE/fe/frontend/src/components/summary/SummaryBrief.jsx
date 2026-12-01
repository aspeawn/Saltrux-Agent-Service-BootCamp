import { useEffect, useState } from 'react'
import { errorText, formatDateTime } from '../format'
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

// entry: useSummaries 의 entries[postId]
// - 저장된 요약을 읽는 중이면 자리만 잡아 두고, 다 읽었는데 없으면 "AI 요약 만들기" 버튼을 보여 준다.
// - 요약이 있으면 만든 시각과 "다시 요약" 버튼을 보여 준다. 다시 요약은 기존 요약을 바꾸므로 한 번 더 묻는다.
// - onRequest: AI 요약 요청, onReload: 저장된 요약 다시 읽기
export default function SummaryBrief({ entry, onRequest, onReload }) {
  const { data, loading, error, startedAt, stored, storedError } = entry ?? {}
  const [confirming, setConfirming] = useState(false)
  const checking = !data && !loading && stored !== 'done' && stored !== 'error'

  return (
    <div className={styles.brief} aria-busy={loading || checking || undefined}>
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
        ) : data ? (
          <span className={`${styles.savedAt} caption1`}>
            <time dateTime={data.createdAt}>{formatDateTime(data.createdAt)}</time> 요약
          </span>
        ) : null}
      </div>

      {data ? (
        <div className={loading ? styles.stale : undefined}>
          <SummaryLines summary={data.summary} />
        </div>
      ) : loading || checking ? (
        <>
          <div className={styles.skeleton} aria-hidden>
            <span />
            <span />
            <span />
          </div>
          {checking ? (
            <span className="sr-only" role="status">
              저장된 요약을 불러오는 중입니다
            </span>
          ) : null}
        </>
      ) : stored === 'error' ? (
        <div className={styles.error}>
          <Alert>저장된 요약을 불러오지 못했습니다. {errorText(storedError)}</Alert>
          <Button size="sm" icon="refresh" onClick={onReload}>
            다시 불러오기
          </Button>
        </div>
      ) : (
        <div className={styles.idle}>
          <p className={`${styles.idleText} label1-reading`}>
            아직 요약이 없습니다. 버튼을 누르면 AI 가 본문을 세 줄로 요약해 저장합니다. 10~20초 걸립니다.
          </p>
          {!error ? (
            <Button size="sm" variant="primary" icon="sparkle" onClick={onRequest}>
              AI 요약 만들기
            </Button>
          ) : null}
        </div>
      )}

      {error && !loading ? (
        <div className={styles.error}>
          <Alert>{errorText(error)}</Alert>
          {data ? <p className={`${styles.note} caption1`}>기존 요약은 그대로 남아 있습니다.</p> : null}
          <Button size="sm" icon="refresh" onClick={onRequest}>
            다시 시도
          </Button>
        </div>
      ) : null}

      {/* 다시 요약: 기존 요약이 새 결과로 바뀌므로 한 번 더 묻는다 */}
      {data && !loading && !error ? (
        confirming ? (
          <div className={styles.confirm} role="group" aria-label="다시 요약 확인">
            <p className={`${styles.confirmText} label2`}>기존 요약을 지우고 새 결과로 바꿉니다. 10~20초 걸립니다.</p>
            <div className={styles.confirmActions}>
              <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                취소
              </Button>
              <Button
                size="sm"
                variant="primary"
                icon="refresh"
                autoFocus
                onClick={() => {
                  setConfirming(false)
                  onRequest()
                }}
              >
                다시 요약
              </Button>
            </div>
          </div>
        ) : (
          <div className={styles.foot}>
            <Button size="sm" variant="ghost" icon="refresh" onClick={() => setConfirming(true)}>
              다시 요약
            </Button>
          </div>
        )
      ) : null}
    </div>
  )
}
