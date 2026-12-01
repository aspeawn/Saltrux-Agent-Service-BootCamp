import styles from './Card.module.css'

// 흰 바탕 + 테두리 패널. as 로 태그를 바꿀 수 있다 (article, section 등).
export default function Card({ as: Tag = 'div', interactive = false, padding = 'md', className = '', children, ...rest }) {
  return (
    <Tag className={`${styles.card} ${styles[padding]} ${interactive ? styles.interactive : ''} ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
