import styles from './Badge.module.css'

// 상태·분류를 나타내는 캡슐 배지.
// tone: neutral | brand | positive | cautionary | negative | violet | cyan | lime | purple | pink | lightBlue
export default function Badge({ tone = 'neutral', dot = false, children, className = '' }) {
  return (
    <span className={`${styles.badge} ${styles[tone]} caption1 caption1-bold ${className}`}>
      {dot ? <span className={styles.dot} aria-hidden /> : null}
      {children}
    </span>
  )
}

// 카테고리마다 같은 색이 나오도록 id 로 색을 고른다.
const categoryTones = ['brand', 'violet', 'cyan', 'lime', 'purple', 'pink', 'lightBlue']
function categoryTone(categoryId) {
  const n = Number(categoryId)
  if (!Number.isFinite(n)) return 'neutral'
  return categoryTones[Math.abs(n) % categoryTones.length]
}

export function CategoryBadge({ id, name }) {
  if (!name) return null
  return (
    <Badge tone={categoryTone(id)} dot>
      {name}
    </Badge>
  )
}
