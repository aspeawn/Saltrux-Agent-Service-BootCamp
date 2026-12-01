import styles from './Page.module.css'

// 화면 본문 틀. 가운데 정렬 + 최대 폭.
export function Page({ width = 'wide', children, className = '' }) {
  return <div className={`${styles.page} ${styles[width]} ${className}`}>{children}</div>
}

// 화면 제목 영역. eyebrow(작은 배지 줄), 제목, 설명, 오른쪽 버튼.
export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className={styles.header}>
      <div className={styles.headerText}>
        {eyebrow ? <div className={styles.eyebrow}>{eyebrow}</div> : null}
        <h1 className={`${styles.title} title2 title2-bold`}>{title}</h1>
        {description ? <p className={`${styles.description} body1-reading`}>{description}</p> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  )
}
