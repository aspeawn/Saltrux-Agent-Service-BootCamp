import { Link } from 'react-router'
import Icon from '../Icon'
import styles from './Button.module.css'

// variant: primary | secondary | ghost | danger
// size: md(40px) | sm(32px) | lg(48px)
// to 를 주면 Link 로, 아니면 button 으로 그린다.
export default function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  iconOnly = false,
  loading = false,
  to,
  className = '',
  children,
  type = 'button',
  disabled,
  ...rest
}) {
  const typeClass = size === 'lg' ? 'body1 body1-bold' : size === 'sm' ? 'label2 label2-medium' : 'label1 label1-bold'
  const cls = [styles.button, styles[variant], styles[size], iconOnly ? styles.iconOnly : '', typeClass, className]
    .filter(Boolean)
    .join(' ')
  const content = (
    <>
      {loading ? <span className={styles.spinner} aria-hidden /> : icon ? <Icon name={icon} size={size === 'sm' ? 16 : 18} /> : null}
      {iconOnly ? <span className="sr-only">{children}</span> : children}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {content}
      </Link>
    )
  }
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  )
}
