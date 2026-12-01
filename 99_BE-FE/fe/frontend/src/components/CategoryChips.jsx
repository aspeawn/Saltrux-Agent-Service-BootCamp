import Chip from './ui/Chip'
import styles from './CategoryChips.module.css'

// "전체" + 카테고리 칩 한 줄. categories 는 useRequest(getCategories) 의 결과.
export default function CategoryChips({ categories, selected, onSelect, allLabel = '전체' }) {
  return (
    <div className={styles.chips} role="group" aria-label="카테고리">
      <Chip selected={!selected} onClick={() => onSelect(null)}>
        {allLabel}
      </Chip>
      {categories.data?.map((c) => (
        <Chip key={c.id} selected={selected === c.id} onClick={() => onSelect(c.id)}>
          {c.name}
        </Chip>
      ))}
      {categories.error ? (
        <span className={`${styles.error} label2`}>
          카테고리를 불러오지 못했습니다.{' '}
          <button type="button" className={styles.retry} onClick={categories.reload}>
            다시 시도
          </button>
        </span>
      ) : null}
    </div>
  )
}
