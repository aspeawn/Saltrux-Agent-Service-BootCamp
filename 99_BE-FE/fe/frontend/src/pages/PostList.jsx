import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { getCategories, insertCategory } from '../api/categories'
import { getPosts } from '../api/posts'
import { useAuth } from '../components/auth/context'
import CategoryChips from '../components/CategoryChips'
import CategoryCreate from '../components/CategoryCreate'
import { formatDate, initial } from '../components/format'
import { buildListQuery, readListQuery } from '../components/listQuery'
import Icon from '../components/Icon'
import { Page, PageHeader } from '../components/layout/Page'
import Alert from '../components/ui/Alert'
import Badge, { CategoryBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Pagination from '../components/ui/Pagination'
import { Empty, ErrorView, Loading } from '../components/ui/Status'
import useRequest from '../components/useRequest'
import styles from './PostList.module.css'

const SIZES = [10, 20, 50]

const readQuery = (searchParams) => readListQuery(searchParams, SIZES)
const buildQuery = (query) => buildListQuery(query, SIZES)

function AuthorLine({ name, createdAt }) {
  return (
    <span className={styles.author}>
      <span className={`${styles.avatar} caption1 caption1-bold`} aria-hidden>
        {initial(name)}
      </span>
      <span className="label2 label2-medium">{name}</span>
      <span className={styles.dotSep} aria-hidden>
        ·
      </span>
      <time className={`${styles.date} label2`} dateTime={createdAt}>
        {formatDate(createdAt)}
      </time>
    </span>
  )
}

function PostCard({ post }) {
  return (
    <li>
      <Card as="article" interactive padding="none" className={styles.card}>
        <Link to={`/posts/${post.id}`} className={styles.cardLink}>
          <div className={styles.cardTop}>
            <CategoryBadge id={post.categoryId} name={post.categoryName} />
          </div>
          <h2 className={`${styles.cardTitle} headline1 headline1-bold`}>{post.title}</h2>
          <div className={styles.cardBottom}>
            <AuthorLine name={post.authorName} createdAt={post.createdAt} />
          </div>
        </Link>
      </Card>
    </li>
  )
}

function PostTable({ posts }) {
  return (
    <Card padding="none" className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr className="label2 label2-bold">
            <th scope="col" className={styles.colCategory}>
              카테고리
            </th>
            <th scope="col">제목</th>
            <th scope="col" className={styles.colAuthor}>
              작성자
            </th>
            <th scope="col" className={styles.colDate}>
              작성일
            </th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td className={styles.colCategory}>
                <CategoryBadge id={post.categoryId} name={post.categoryName} />
              </td>
              <td>
                <Link to={`/posts/${post.id}`} className={`${styles.rowTitle} body2 body2-bold`}>
                  {post.title}
                </Link>
              </td>
              <td className={`${styles.colAuthor} label2`}>{post.authorName}</td>
              <td className={`${styles.colDate} label2`}>
                <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

export default function PostList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = readQuery(searchParams)
  const notice = useLocation().state?.notice // 다른 화면에서 넘겨준 안내 (예: 삭제 완료)
  const [view, setView] = useState('card') // 화면 상태: card | table
  const { member } = useAuth()

  const categories = useRequest('categories', () => getCategories())
  const posts = useRequest(`posts:${query.category}:${query.page}:${query.size}`, (signal) =>
    getPosts({ categoryId: query.category, page: query.page, size: query.size }, { signal }),
  )

  const hrefFor = (patch) => `/posts${buildQuery({ ...query, ...patch })}`
  const categoryName = categories.data?.find((c) => c.id === query.category)?.name
  const shown = posts.data ?? posts.staleData // 다음 페이지를 불러오는 동안 이전 목록을 흐리게 보여 준다

  return (
    <Page>
      <PageHeader
        eyebrow={
          <>
            <Badge tone="brand">ARCHIVE</Badge>
            <span className={`${styles.endpoint} caption1`}>GET /api/posts</span>
          </>
        }
        title="복습 게시글 목록"
        description="쌓인 핵심 기술 노트를 주기적으로 다시 읽고, 퀴즈로 꺼내 보며 오래 기억하세요."
        actions={
          <Button variant="primary" size="lg" icon="edit" to={query.category ? `/posts/new?category=${query.category}` : '/posts/new'}>
            새 게시글 작성
          </Button>
        }
      />

      {notice ? (
        <div className={styles.notice}>
          <Alert tone="positive">{notice}</Alert>
        </div>
      ) : null}

      {/* 카테고리 */}
      <Card padding="sm" className={styles.categoryBar}>
        <div className={styles.barHead}>
          <p className={`${styles.barLabel} caption1 caption1-bold`}>카테고리 탐색</p>
          {member && categories.data ? (
            <div className={styles.barCreate}>
              <CategoryCreate
                existing={categories.data}
                onCreated={(category) => {
                  categories.setData((list) => insertCategory(list, category))
                  // 만든 카테고리로 바로 거른다. 안내는 기존 notice 자리에 보여 준다
                  setSearchParams(buildQuery({ ...query, category: category.id, page: 1 }), {
                    state: { notice: `'${category.name}' 카테고리를 만들었습니다. 이 카테고리로 첫 글을 써 보세요.` },
                  })
                }}
              />
            </div>
          ) : null}
        </div>
        <CategoryChips
          categories={categories}
          selected={query.category}
          onSelect={(category) => setSearchParams(buildQuery({ ...query, category, page: 1 }))}
        />
      </Card>

      {/* 조건 요약 + 보기 전환 */}
      <div className={styles.toolbar}>
        <div className={`${styles.conditions} label2`}>
          <span className={styles.condLabel}>선택 조건:</span>
          <span className={`${styles.condTag} label2-medium`}>카테고리: {query.category ? categoryName ?? '…' : '전체'}</span>
          <span className={`${styles.condTag} label2-medium`}>정렬: 최신순</span>
          {shown ? (
            <span className={styles.condCount}>
              검색 결과 총 <strong>{shown.totalElements.toLocaleString()}</strong>건
            </span>
          ) : null}
          {query.category ? (
            <Link to="/posts" className={`${styles.reset} label2-bold`}>
              <Icon name="refresh" size={14} />
              필터 초기화
            </Link>
          ) : null}
        </div>
        <div className={styles.viewToggle} role="group" aria-label="보기 방식">
          <button
            type="button"
            className={`${styles.viewButton} ${view === 'card' ? styles.viewActive : ''}`}
            aria-pressed={view === 'card'}
            onClick={() => setView('card')}
            title="카드형 보기"
          >
            <Icon name="grid" size={18} />
            <span className="sr-only">카드형 보기</span>
          </button>
          <button
            type="button"
            className={`${styles.viewButton} ${view === 'table' ? styles.viewActive : ''}`}
            aria-pressed={view === 'table'}
            onClick={() => setView('table')}
            title="테이블 보기"
          >
            <Icon name="list" size={18} />
            <span className="sr-only">테이블 보기</span>
          </button>
        </div>
      </div>

      {/* 목록 */}
      {posts.error ? (
        <ErrorView error={posts.error} title="게시글을 불러오지 못했습니다" onRetry={posts.reload} />
      ) : !shown ? (
        <Loading label="게시글을 불러오는 중입니다" />
      ) : shown.items.length === 0 ? (
        shown.totalElements > 0 ? (
          <Empty
            title="이 페이지에는 게시글이 없습니다"
            description={`전체 ${shown.totalPages}페이지까지 있습니다.`}
            action={<Button to={hrefFor({ page: 1 })}>첫 페이지로</Button>}
          />
        ) : query.category ? (
          <Empty
            title="조건과 일치하는 게시글이 없습니다"
            description="다른 카테고리를 고르거나 전체 목록으로 돌아가세요."
            action={<Button to="/posts">전체 목록으로 돌아가기</Button>}
          />
        ) : (
          <Empty
            title="아직 게시글이 없습니다"
            description="첫 복습 노트를 작성해 보세요."
            action={
              <Button variant="primary" icon="edit" to="/posts/new">
                새 게시글 작성
              </Button>
            }
          />
        )
      ) : (
        <div className={posts.loading ? styles.stale : undefined} aria-busy={posts.loading}>
          {view === 'card' ? (
            <ul className={styles.grid}>
              {shown.items.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </ul>
          ) : (
            <PostTable posts={shown.items} />
          )}
        </div>
      )}

      {/* 페이지 이동 */}
      {shown && shown.items.length > 0 ? (
        <div className={styles.pager}>
          <div className={`${styles.pageInfo} label2`}>
            <span>
              페이지{' '}
              <strong>
                {query.page} / {shown.totalPages}
              </strong>
            </span>
            <span className={styles.muted}>(전체 {shown.totalElements.toLocaleString()}개 항목)</span>
            <label className={styles.sizeLabel}>
              보기:
              <select
                className={`${styles.sizeSelect} label2`}
                value={query.size}
                onChange={(e) => setSearchParams(buildQuery({ ...query, size: Number(e.target.value), page: 1 }))}
              >
                {SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}개씩
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Pagination page={query.page} totalPages={shown.totalPages} hrefFor={(page) => hrefFor({ page })} label="게시글 페이지 이동" />
        </div>
      ) : null}
    </Page>
  )
}
