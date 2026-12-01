import Icon from '../Icon'
import styles from './Alert.module.css'

// 폼 위에 띄우는 한 줄 안내. tone: negative | positive | info
export default function Alert({ tone = 'negative', children }) {
  if (!children) return null
  return (
    <div className={`${styles.alert} ${styles[tone]} label1-reading`} role={tone === 'negative' ? 'alert' : 'status'}>
      <Icon name={tone === 'positive' ? 'check' : 'alert'} size={18} className={styles.icon} />
      <span>{children}</span>
    </div>
  )
}
