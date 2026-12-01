import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { createComment, deleteComment, getComments, updateComment } from '../../api/comments'
import { useAuth } from '../auth/context'
import { errorText, formatDateTime, formatRelative, initial } from '../format'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Pagination from '../ui/Pagination'
import { Empty, ErrorView, Loading } from '../ui/Status'
import useRequest from '../useRequest'
import styles from './CommentSection.module.css'

const SIZE = 20
const MAX = 1000

// 작성 후 1초 넘게 지나 바뀌었으면 "수정됨"으로 본다 (작성 직후 두 값이 미세하게 다를 수 있다)
const isEdited = (c) => new Date(c.updatedAt) - new Date(c.createdAt) > 1000

function validate(body) {
  const text = body.trim()
  if (!text) return '댓글 내용을 입력해 주세요.'
  if (text.length > MAX) return `댓글은 ${MAX}자까지 쓸 수 있습니다.`
  return ''
}

function CommentEditor({ initialValue = '', submitLabel, onSubmit, onCancel, autoFocus = false }) {
  const [body, setBody] = useState(initialValue)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const problem = validate(body)
    if (problem) {
      setError(problem)
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSubmit(body.trim())
      setBody('')
    } catch (err) {
      setError(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className={styles.editor} onSubmit={handleSubmit} noValidate>
      <label className="sr-only" htmlFor={autoFocus ? 'comment-edit' : 'comment-new'}>
        댓글 내용
      </label>
      <textarea
        id={autoFocus ? 'comment-edit' : 'comment-new'}
        className={`${styles.textarea} body2`}
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="복습하면서 떠오른 생각이나 보충할 내용을 남겨 주세요."
        aria-invalid={error ? true : undefined}
        autoFocus={autoFocus}
      />
      {error ? <Alert>{error}</Alert> : null}
      <div className={styles.editorBar}>
        <span className={`${styles.counter} ${body.trim().length > MAX ? styles.over : ''} caption1`}>
          {body.trim().length.toLocaleString()} / {MAX.toLocaleString()}
        </span>
        <div className={styles.editorActions}>
          {onCancel ? (
            <Button size="sm" variant="ghost" onClick={onCancel} disabled={saving}>
              취소
            </Button>
          ) : null}
          <Button size="sm" variant="primary" type="submit" loading={saving}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  )
}

function CommentItem({ comment, isMine, onUpdated, onDeleted }) {
  const [mode, setMode] = useState('view') // view | edit | confirmDelete
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    setDeleting(true)
    setError('')
    try {
      await deleteComment(comment.id)
      onDeleted(comment.id)
    } catch (err) {
      setError(errorText(err))
      setDeleting(false)
    }
  }

  return (
    <li className={styles.item}>
      <span className={`${styles.avatar} label2 label2-bold`} aria-hidden>
        {initial(comment.author?.nickname)}
      </span>
      <div className={styles.itemBody}>
        <div className={styles.meta}>
          <span className={`${styles.nickname} label1 label1-bold`}>{comment.author?.nickname}</span>
          {isMine ? <span className={`${styles.mine} caption2 caption2-bold`}>내 댓글</span> : null}
          <time className={`${styles.time} caption1`} dateTime={comment.createdAt} title={formatDateTime(comment.createdAt)}>
            {formatRelative(comment.createdAt)}
          </time>
          {isEdited(comment) ? (
            <span className={`${styles.time} caption1`} title={`수정: ${formatDateTime(comment.updatedAt)}`}>
              (수정됨)
            </span>
          ) : null}
        </div>

        {mode === 'edit' ? (
          <CommentEditor
            initialValue={comment.body}
            submitLabel="수정 저장"
            autoFocus
            onCancel={() => setMode('view')}
            onSubmit={async (body) => {
              const updated = await updateComment(comment.id, body)
              onUpdated(updated)
              setMode('view')
            }}
          />
        ) : (
          <p className={`${styles.text} body2-reading`}>{comment.body}</p>
        )}

        {error ? <Alert>{error}</Alert> : null}

        {isMine && mode === 'view' ? (
          <div className={styles.itemActions}>
            <button type="button" className={`${styles.link} caption1 caption1-medium`} onClick={() => setMode('edit')}>
              수정
            </button>
            <button type="button" className={`${styles.link} caption1 caption1-medium`} onClick={() => setMode('confirmDelete')}>
              삭제
            </button>
          </div>
        ) : null}

        {mode === 'confirmDelete' ? (
          <div className={styles.confirm} role="group" aria-label="댓글 삭제 확인">
            <span className="label2">이 댓글을 삭제할까요? 되돌릴 수 없습니다.</span>
            <div className={styles.editorActions}>
              <Button size="sm" variant="ghost" onClick={() => setMode('view')} disabled={deleting}>
                취소
              </Button>
              <Button size="sm" variant="danger" onClick={handleDelete} loading={deleting} autoFocus>
                삭제
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </li>
  )
}

export default function CommentSection({ postId }) {
  const { member } = useAuth()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Math.floor(Number(searchParams.get('cpage'))) || 1)

  const comments = useRequest(`comments:${postId}:${page}`, (signal) => getComments(postId, { page, size: SIZE }, { signal }))
  const shown = comments.data ?? comments.staleData

  // 주소가 #comments 로 끝나면 (홈의 "토론 참여하기" 등) 댓글 영역으로 스크롤한다
  const sectionRef = useRef(null)
  const wantsComments = location.hash === '#comments'
  useEffect(() => {
    if (wantsComments) sectionRef.current?.scrollIntoView({ block: 'start' })
  }, [wantsComments, postId])

  const hrefFor = (p) => {
    const params = new URLSearchParams(searchParams)
    if (p > 1) params.set('cpage', p)
    else params.delete('cpage')
    const s = params.toString()
    return `${location.pathname}${s ? `?${s}` : ''}#comments`
  }

  function goToPage(p) {
    if (p === page) comments.reload()
    else {
      const params = new URLSearchParams(searchParams)
      if (p > 1) params.set('cpage', p)
      else params.delete('cpage')
      setSearchParams(params)
    }
  }

  async function handleCreate(body) {
    await createComment(postId, { authorId: member.id, body })
    // 댓글은 작성 순으로 쌓이므로 새 댓글은 마지막 페이지에 있다
    const total = (shown?.totalElements ?? 0) + 1
    goToPage(Math.max(1, Math.ceil(total / SIZE)))
  }

  function handleDeleted() {
    // 지운 뒤 이 페이지가 비면 앞 페이지로
    const remaining = (shown?.items.length ?? 1) - 1
    goToPage(remaining === 0 && page > 1 ? page - 1 : page)
  }

  return (
    <section id="comments" ref={sectionRef} className={styles.section} aria-labelledby="comments-title">
      <h2 id="comments-title" className={`${styles.title} heading2 heading2-bold`}>
        토론 및 피드백
        {shown ? <span className={`${styles.count} heading2`}>{shown.totalElements.toLocaleString()}</span> : null}
      </h2>

      <Card padding="md" className={styles.formCard}>
        {member ? (
          <div className={styles.formRow}>
            <span className={`${styles.avatar} label2 label2-bold`} aria-hidden>
              {initial(member.nickname)}
            </span>
            <div className={styles.formMain}>
              <CommentEditor key={`new-${shown?.totalElements ?? 0}`} submitLabel="댓글 등록" onSubmit={handleCreate} />
            </div>
          </div>
        ) : (
          <div className={styles.loginPrompt}>
            <p className="body2">댓글을 남기려면 로그인하세요.</p>
            <Button size="sm" variant="primary" to="/login" state={{ from: location.pathname + location.search }}>
              로그인
            </Button>
          </div>
        )}
      </Card>

      {comments.error ? (
        <ErrorView error={comments.error} title="댓글을 불러오지 못했습니다" onRetry={comments.reload} />
      ) : !shown ? (
        <Loading label="댓글을 불러오는 중입니다" />
      ) : shown.items.length === 0 ? (
        <Empty icon="comment" title="아직 댓글이 없습니다" description="첫 피드백을 남겨 보세요." />
      ) : (
        <ul className={`${styles.list} ${comments.loading ? styles.stale : ''}`} aria-busy={comments.loading}>
          {shown.items.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              isMine={member != null && member.id === c.author?.id}
              onUpdated={(updated) =>
                comments.setData((d) => ({ ...d, items: d.items.map((x) => (x.id === updated.id ? updated : x)) }))
              }
              onDeleted={handleDeleted}
            />
          ))}
        </ul>
      )}

      {shown && shown.totalPages > 1 ? (
        <div className={styles.pager}>
          <Pagination page={page} totalPages={shown.totalPages} hrefFor={hrefFor} label="댓글 페이지 이동" />
        </div>
      ) : null}
    </section>
  )
}
