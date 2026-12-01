import { Link, useParams } from 'react-router'
import { getPost } from '../api/posts'
import CommentSection from '../components/comments/CommentSection'
import { formatDateTime, initial } from '../components/format'
import Icon from '../components/Icon'
import { Page } from '../components/layout/Page'
import { CategoryBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { Empty, ErrorView, Loading } from '../components/ui/Status'
import PostOwnerActions from '../components/posts/PostOwnerActions'
import useRequest from '../components/useRequest'
import { useAuth } from '../components/auth/context'
import styles from './PostDetail.module.css'

// 작성 후 1초 넘게 지나 바뀌었으면 수정된 글로 본다
const isEdited = (p) => new Date(p.updatedAt) - new Date(p.createdAt) > 1000

// http(s) 링크만 링크로 만든다
function safeUrl(url) {
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null
  } catch {
    return null
  }
}

function Breadcrumb({ title }) {
  return (
    <nav aria-label="현재 위치" className={`${styles.breadcrumb} label2`}>
      <Link to="/">홈</Link>
      <Icon name="chevronRight" size={14} />
      <Link to="/posts">게시글 목록</Link>
      <Icon name="chevronRight" size={14} />
      <span aria-current="page" className={styles.crumbCurrent}>
        {title}
      </span>
    </nav>
  )
}

export default function PostDetail() {
  const { postId } = useParams()
  const { member } = useAuth()
  const validId = /^\d+$/.test(postId)
  const post = useRequest(`post:${postId}`, (signal) =>
    validId ? getPost(postId, { signal }) : Promise.reject({ code: 'POST_NOT_FOUND' }),
  )

  if (post.loading) {
    return (
      <Page width="narrow">
        <Loading label="게시글을 불러오는 중입니다" />
      </Page>
    )
  }

  if (post.error) {
    const notFound = post.error.code === 'POST_NOT_FOUND'
    return (
      <Page width="narrow">
        {notFound ? (
          <Empty
            icon="alert"
            title="게시글을 찾을 수 없습니다"
            description="삭제되었거나 없는 게시글입니다."
            action={<Button to="/posts">목록으로 돌아가기</Button>}
          />
        ) : (
          <ErrorView error={post.error} title="게시글을 불러오지 못했습니다" onRetry={post.reload} />
        )}
      </Page>
    )
  }

  const p = post.data
  const reference = p.referenceUrl ? safeUrl(p.referenceUrl) : null

  return (
    <Page width="narrow">
      <Breadcrumb title={p.title} />

      <Card as="article" padding="lg" className={styles.article}>
        <header className={styles.head}>
          <CategoryBadge id={p.category?.id} name={p.category?.name} />
          <h1 className={`${styles.title} title2 title2-bold`}>{p.title}</h1>
          <div className={styles.meta}>
            <span className={`${styles.avatar} label1 label1-bold`} aria-hidden>
              {initial(p.author?.nickname)}
            </span>
            <span className={styles.metaText}>
              <span className={`${styles.author} label1 label1-bold`}>{p.author?.nickname}</span>
              <span className={`${styles.dates} caption1`}>
                <time dateTime={p.createdAt}>{formatDateTime(p.createdAt)}</time>
                {isEdited(p) ? (
                  <>
                    {' · 수정 '}
                    <time dateTime={p.updatedAt}>{formatDateTime(p.updatedAt)}</time>
                  </>
                ) : null}
              </span>
            </span>
          </div>
        </header>

        <div className={`${styles.content} body1-reading`}>{p.content}</div>

        {p.referenceUrl ? (
          <div className={styles.reference}>
            <span className={`${styles.refLabel} caption1 caption1-bold`}>
              <Icon name="link" size={14} />
              참고 자료
            </span>
            {reference ? (
              <a href={reference} target="_blank" rel="noopener noreferrer" className={`${styles.refLink} label1`}>
                {p.referenceUrl}
              </a>
            ) : (
              <span className={`${styles.refText} label1`}>{p.referenceUrl}</span>
            )}
          </div>
        ) : null}
      </Card>

      <div className={styles.back}>
        <Button variant="ghost" size="sm" icon="chevronLeft" to="/posts">
          목록으로
        </Button>
        {member && member.id === p.author?.id ? <PostOwnerActions postId={p.id} /> : null}
      </div>

      <CommentSection postId={p.id} />
    </Page>
  )
}
