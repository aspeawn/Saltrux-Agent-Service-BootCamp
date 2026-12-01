import { useEffect, useRef, useState } from 'react'
import { CATEGORY_NAME_MAX, createCategory } from '../api/categories'
import { errorText } from './format'
import Button from './ui/Button'
import { TextField } from './ui/Field'
import styles from './CategoryCreate.module.css'

// "새 카테고리" 버튼을 누르면 이름 입력 칸이 펼쳐지는 작은 폼.
// 글 작성 <form> 안에서도 쓰므로 <form> 을 만들지 않고 Enter 를 직접 처리한다.
// - existing: 지금 카테고리 목록. 같은 이름이면 요청 전에 막는다 (서버도 409 로 막는다)
// - onCreated(category): 만든 카테고리 { id, name } 를 받는다
export default function CategoryCreate({ existing, onCreated }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const toggleRef = useRef(null)
  const wasOpen = useRef(false)

  // 입력 칸을 닫으면 포커스를 "새 카테고리" 버튼으로 돌려준다
  useEffect(() => {
    if (wasOpen.current && !open) toggleRef.current?.focus()
    wasOpen.current = open
  }, [open])

  function close() {
    setOpen(false)
    setName('')
    setError('')
  }

  async function submit() {
    if (saving) return
    const trimmed = name.trim()
    if (!trimmed) return setError('카테고리 이름을 입력해 주세요.')
    if (trimmed.length > CATEGORY_NAME_MAX) return setError(`카테고리 이름은 ${CATEGORY_NAME_MAX}자까지 쓸 수 있습니다.`)
    // 서버는 대소문자를 구분하지 않고 같은 이름으로 본다
    if (existing?.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      return setError(`'${trimmed}' 카테고리가 이미 있습니다.`)
    }

    setSaving(true)
    setError('')
    try {
      const created = await createCategory(trimmed)
      setSaving(false)
      close()
      onCreated(created)
    } catch (err) {
      setSaving(false)
      setError(err.code === 'CATEGORY_NAME_DUPLICATE' ? `'${trimmed}' 카테고리가 이미 있습니다.` : errorText(err))
    }
  }

  if (!open) {
    return (
      <Button ref={toggleRef} size="sm" variant="ghost" icon="plus" onClick={() => setOpen(true)}>
        새 카테고리
      </Button>
    )
  }

  return (
    <div className={styles.form} role="group" aria-label="새 카테고리 만들기">
      <div className={styles.input}>
        <TextField
          aria-label="새 카테고리 이름"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (error) setError('')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault() // 바깥 글 작성 폼이 제출되지 않게 한다
              submit()
            } else if (e.key === 'Escape') {
              e.stopPropagation()
              close()
            }
          }}
          error={error}
          placeholder={`새 카테고리 이름 (${CATEGORY_NAME_MAX}자 이내)`}
          maxLength={CATEGORY_NAME_MAX + 20}
          autoFocus
        />
      </div>
      <div className={styles.actions}>
        <Button variant="primary" loading={saving} onClick={submit}>
          추가
        </Button>
        <Button variant="ghost" onClick={close} disabled={saving}>
          취소
        </Button>
      </div>
    </div>
  )
}
