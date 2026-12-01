import { useState } from 'react'
import { useNavigate } from 'react-router'
import { deletePost } from '../../api/posts'
import { errorText } from '../format'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import styles from './PostOwnerActions.module.css'

// 작성자에게만 보이는 수정·삭제. 삭제는 그 자리에서 한 번 더 확인한다.
// 서버는 요청자를 확인하지 않으므로 이것은 화면에서 숨기는 것일 뿐이다.
export default function PostOwnerActions({ postId }) {
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    setDeleting(true)
    setError('')
    try {
      await deletePost(postId)
      navigate('/posts', { replace: true, state: { notice: '게시글을 삭제했습니다.' } })
    } catch (err) {
      setError(errorText(err))
      setDeleting(false)
    }
  }

  if (confirming) {
    return (
      <div className={styles.confirm} role="group" aria-label="게시글 삭제 확인">
        <p className="label1-reading">
          이 게시글을 삭제할까요? <strong>댓글과 퀴즈도 함께 지워지며</strong> 되돌릴 수 없습니다.
        </p>
        {error ? <Alert>{error}</Alert> : null}
        <div className={styles.buttons}>
          <Button size="sm" variant="ghost" onClick={() => setConfirming(false)} disabled={deleting}>
            취소
          </Button>
          <Button size="sm" variant="danger" icon="trash" onClick={handleDelete} loading={deleting} autoFocus>
            삭제
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.buttons}>
      <Button size="sm" icon="edit" to={`/posts/${postId}/edit`}>
        수정
      </Button>
      <Button size="sm" variant="danger" icon="trash" onClick={() => setConfirming(true)}>
        삭제
      </Button>
    </div>
  )
}
