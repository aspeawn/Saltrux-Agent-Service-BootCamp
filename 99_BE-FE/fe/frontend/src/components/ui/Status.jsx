import { errorText } from '../format'
import Icon from '../Icon'
import Button from './Button'
import styles from './Status.module.css'

// 불러오는 중 / 빈 목록 / 에러 표시

export function Loading({ label = '불러오는 중입니다' }) {
  return (
    <div className={styles.box} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden />
      <p className={`${styles.desc} body2`}>{label}</p>
    </div>
  )
}

export function Empty({ icon = 'inbox', title, description, action }) {
  return (
    <div className={styles.box}>
      <span className={styles.icon}>
        <Icon name={icon} size={28} />
      </span>
      <p className={`${styles.title} headline1 headline1-bold`}>{title}</p>
      {description ? <p className={`${styles.desc} body2`}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  )
}

export function ErrorView({ error, title = '불러오지 못했습니다', onRetry }) {
  const message = errorText(error)
  return (
    <div className={styles.box} role="alert">
      <span className={`${styles.icon} ${styles.errorIcon}`}>
        <Icon name="alert" size={28} />
      </span>
      <p className={`${styles.title} headline1 headline1-bold`}>{title}</p>
      <p className={`${styles.desc} body2`}>{message}</p>
      {onRetry ? (
        <div className={styles.action}>
          <Button icon="refresh" onClick={onRetry}>
            다시 시도
          </Button>
        </div>
      ) : null}
    </div>
  )
}
