import { useId } from 'react'
import Icon from '../Icon'
import styles from './Field.module.css'

// 라벨 + 입력 + 도움말/에러를 묶는다. 실제 입력 요소는 children 함수로 받는다.
function FieldShell({ label, hint, error, required, children }) {
  const id = useId()
  const hintId = `${id}-hint`
  const describedBy = error || hint ? hintId : undefined
  return (
    <div className={styles.field}>
      {label ? (
        <label htmlFor={id} className={`${styles.label} label1 label1-bold`}>
          {label}
          {required ? <span className={styles.required}> *</span> : null}
        </label>
      ) : null}
      {children({ id, describedBy, invalid: Boolean(error) })}
      {error ? (
        <p id={hintId} className={`${styles.error} caption1`} role="alert">
          <Icon name="alert" size={14} />
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className={`${styles.hint} caption1`}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export function TextField({ label, hint, error, required, size = 'md', className = '', ...rest }) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          className={`${styles.control} ${styles[size]} body2 ${className}`}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          required={required}
          {...rest}
        />
      )}
    </FieldShell>
  )
}

export function TextArea({ label, hint, error, required, rows = 8, className = '', ...rest }) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required}>
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          rows={rows}
          className={`${styles.control} ${styles.textarea} body1-reading ${className}`}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          required={required}
          {...rest}
        />
      )}
    </FieldShell>
  )
}

export function SelectField({ label, hint, error, required, size = 'md', children, className = '', ...rest }) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required}>
      {({ id, describedBy, invalid }) => (
        <span className={styles.selectWrap}>
          <select
            id={id}
            className={`${styles.control} ${styles.select} ${styles[size]} body2 ${className}`}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            required={required}
            {...rest}
          >
            {children}
          </select>
          <Icon name="chevronDown" size={16} className={styles.selectIcon} />
        </span>
      )}
    </FieldShell>
  )
}
