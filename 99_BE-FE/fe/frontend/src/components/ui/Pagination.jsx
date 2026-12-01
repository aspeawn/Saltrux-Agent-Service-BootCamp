import { Link } from 'react-router'
import Icon from '../Icon'
import styles from './Pagination.module.css'

// 페이지는 1부터. hrefFor(page) 로 각 페이지의 주소를 만든다 (URL 쿼리스트링에 페이지를 둔다).
function pageWindow(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const list = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const out = []
  list.forEach((p, i) => {
    if (i > 0 && p - list[i - 1] > 1) out.push(`gap-${p}`)
    out.push(p)
  })
  return out
}

function Step({ to, disabled, icon, label }) {
  if (disabled) {
    return (
      <span className={`${styles.item} ${styles.disabled}`} aria-hidden>
        <Icon name={icon} size={16} />
      </span>
    )
  }
  return (
    <Link to={to} className={styles.item} aria-label={label}>
      <Icon name={icon} size={16} />
    </Link>
  )
}

export default function Pagination({ page, totalPages, hrefFor, label = '페이지 이동' }) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label={label} className={styles.nav}>
      <Step to={hrefFor(1)} disabled={page <= 1} icon="chevronsLeft" label="첫 페이지" />
      <Step to={hrefFor(page - 1)} disabled={page <= 1} icon="chevronLeft" label="이전 페이지" />
      {pageWindow(page, totalPages).map((p) =>
        typeof p === 'string' ? (
          <span key={p} className={`${styles.gap} label1`} aria-hidden>
            …
          </span>
        ) : (
          <Link
            key={p}
            to={hrefFor(p)}
            className={`${styles.item} ${p === page ? styles.current : ''} label1 ${p === page ? 'label1-bold' : 'label1-medium'}`}
            aria-current={p === page ? 'page' : undefined}
            aria-label={`${p} 페이지`}
          >
            {p}
          </Link>
        ),
      )}
      <Step to={hrefFor(page + 1)} disabled={page >= totalPages} icon="chevronRight" label="다음 페이지" />
      <Step to={hrefFor(totalPages)} disabled={page >= totalPages} icon="chevronsRight" label="마지막 페이지" />
    </nav>
  )
}
