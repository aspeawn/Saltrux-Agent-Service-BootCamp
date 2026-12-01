import styles from './Chip.module.css'

// 선택할 수 있는 칩. 카테고리 필터 등에 쓴다.
export default function Chip({ selected = false, children, ...rest }) {
  return (
    <button
      type="button"
      className={`${styles.chip} ${selected ? styles.selected : ''} label1 ${selected ? 'label1-bold' : 'label1-medium'}`}
      aria-pressed={selected}
      {...rest}
    >
      {children}
    </button>
  )
}
