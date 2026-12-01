import { Link } from 'react-router'
import { getLatestComment } from '../../api/comments'
import { errorText, formatDateTime, formatRelative, initial } from '../format'
import Icon from '../Icon'
import { CategoryBadge } from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'
import useRequest from '../useRequest'
import styles from './FeedbackCard.module.css'

// 최근 게시글 하나 + 그 글의 가장 최근 댓글.
// 카드마다 댓글을 따로 불러서, 한 카드가 실패해도 다른 카드는 그대로 보인다.
export default function FeedbackCard({ post }) {
  const feedback = useRequest(`latest-comment:${post.id}`, (signal) => getLatestComment(post.id, { signal }))
  const latest = feedback.data?.latest

  return (
    <li>
      <Card as="article" padding="none" className={styles.card}>
        <div className={styles.inner}>
          <div className={styles.meta}>
            <CategoryBadge id={post.categoryId} name={post.categoryName} />
            <span className={`${styles.when} caption1`}>
              {latest ? (
                <time dateTime={latest.createdAt} title={formatDateTime(latest.createdAt)}>
                  {formatRelative(latest.createdAt)} 피드백 등록
                </time>
              ) : (
                <time dateTime={post.createdAt}>{formatRelative(post.createdAt)} 작성</time>
              )}
            </span>
          </div>
          <h3 className={`${styles.title} headline1 headline1-bold`}>
            <Link to={`/posts/${post.id}`}>{post.title}</Link>
          </h3>

          {feedback.loading ? (
            <div className={styles.quoteSkeleton} aria-hidden />
          ) : feedback.error ? (
            <p className={`${styles.error} label2`} role="alert">
              피드백을 불러오지 못했습니다. {errorText(feedback.error)}{' '}
              <button type="button" className={styles.retry} onClick={feedback.reload}>
                다시 시도
              </button>
            </p>
          ) : latest ? (
            <figure className={styles.quote}>
              <span className={`${styles.avatar} caption1 caption1-bold`} aria-hidden>
                {initial(latest.author?.nickname)}
              </span>
              <div className={styles.quoteBody}>
                <figcaption className={`${styles.author} label2 label2-bold`}>{latest.author?.nickname}</figcaption>
                <blockquote className={`${styles.text} label1-reading`}>“{latest.body}”</blockquote>
              </div>
            </figure>
          ) : (
            <p className={`${styles.empty} label1-reading`}>아직 피드백이 없습니다. 첫 의견을 남겨 보세요.</p>
          )}

          <div className={styles.footer}>
            <span className={`${styles.count} caption1`}>
              <Icon name="comment" size={14} />
              코멘트 {feedback.data ? feedback.data.total.toLocaleString() : '–'}
            </span>
            <Button size="sm" to={`/posts/${post.id}#comments`}>
              토론 참여하기
              <Icon name="chevronRight" size={14} />
            </Button>
          </div>
        </div>
      </Card>
    </li>
  )
}
