import { Link, useSearchParams } from 'react-router'
import { getCategories } from '../api/categories'
import { getPosts } from '../api/posts'
import CategoryChips from '../components/CategoryChips'
import { formatDate } from '../components/format'
import Icon from '../components/Icon'
import { Page, PageHeader } from '../components/layout/Page'
import { buildListQuery, readListQuery } from '../components/listQuery'
import SummaryBrief from '../components/summary/SummaryBrief'
import useSummaries from '../components/summary/useSummaries'
import Badge, { CategoryBadge } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Pagination from '../components/ui/Pagination'
import { Empty, ErrorView, Loading } from '../components/ui/Status'
import useRequest from '../components/useRequest'
import styles from './Summaries.module.css'

const SIZES = [10]

function SummaryCard({ post, entry, onRequest, onReload }) {
  const done = entry?.data && !entry.loading
  return (
    <li>
      <Card as="article" padding="none" className={styles.card}>
        <div className={styles.cardInner}>
          <div className={styles.cardMeta}>
            <CategoryBadge id={post.categoryId} name={post.categoryName} />
            <span className={`${styles.postNo} caption1`}>포스트 #{post.id}</span>
            <span className={`${styles.postNo} caption1`}>· {formatDate(post.createdAt)}</span>
            {done ? (
              <Badge tone="positive" className={styles.doneBadge}>
                요약 저장됨
              </Badge>
            ) : null}
          </div>
          <h2 className={`${styles.cardTitle} headline1 headline1-bold`}>
            <Link to={`/posts/${post.id}`}>{post.title}</Link>
          </h2>

          <SummaryBrief entry={entry} onRequest={onRequest} onReload={onReload} />

          <div className={styles.cardFooter}>
            <Link to={`/posts/${post.id}`} className={`${styles.origin} label2 label2-bold`}>
              원문 전체 포스트 보기
              <Icon name="chevronRight" size={14} />
            </Link>
          </div>
        </div>
      </Card>
    </li>
  )
}

function SideTips() {
  return (
    <aside className={styles.side} aria-label="도움말">
      <Card padding="md" className={styles.sideCard}>
        <h2 className={`${styles.sideTitle} headline2 headline2-bold`}>요약 노트 쓰는 법</h2>
        <ol className={`${styles.steps} label1-reading`}>
          <li>요약이 없는 카드에서 <strong>AI 요약 만들기</strong>를 누르세요.</li>
          <li>AI 가 본문을 핵심 주제·주요 내용·핵심 키워드 세 줄로 줄여 저장합니다. 다시 열어도 남아 있습니다.</li>
          <li>
            <strong>다시 요약</strong>을 누르면 기존 요약을 지우고 새 결과로 바꿉니다.
          </li>
          <li>글의 제목이나 본문을 고치면 저장된 요약은 지워집니다. 고친 내용으로 다시 요약하세요.</li>
        </ol>
      </Card>
      <Card padding="md" className={`${styles.sideCard} ${styles.tip}`}>
        <span className={styles.tipIcon} aria-hidden>
          <Icon name="sparkle" size={18} />
        </span>
        <div>
          <h2 className={`${styles.sideTitle} label1 label1-bold`}>인출 단서 활용 팁</h2>
          <p className={`${styles.tipText} label2`}>
            요약 항목의 번호만 보고 본문의 핵심 내용을 먼저 떠올려 본 뒤 텍스트를 읽으면, 그냥 다시 읽을 때보다 오래 기억에 남습니다.
          </p>
        </div>
      </Card>
    </aside>
  )
}

export default function Summaries() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = readListQuery(searchParams, SIZES)
  const categories = useRequest('categories', () => getCategories())
  const posts = useRequest(`posts:${query.category}:${query.page}:${query.size}`, (signal) =>
    getPosts({ categoryId: query.category, page: query.page, size: query.size }, { signal }),
  )
  const shown = posts.data ?? posts.staleData
  // 지금 보이는 글들의 저장된 요약을 바로 읽는다 (AI 는 부르지 않는다)
  const { entries, load, request } = useSummaries(shown?.items.map((p) => p.id))

  return (
    <Page>
      <PageHeader
        eyebrow={
          <>
            <Badge tone="brand">AI 인출 가속기</Badge>
            <span className={`${styles.endpoint} caption1`}>GET · POST /api/posts/{'{postId}'}/summary</span>
          </>
        }
        title="AI 핵심 요약 노트"
        description="긴 포스트를 세 줄로 압축해 빠르게 다시 떠올리고, 기억이 흐려진 부분만 원문으로 돌아가 확인하세요."
      />

      <Card padding="sm" className={styles.filterBar}>
        <CategoryChips
          categories={categories}
          selected={query.category}
          allLabel="전체 요약"
          onSelect={(category) => setSearchParams(buildListQuery({ ...query, category, page: 1 }, SIZES))}
        />
        <span className={`${styles.sort} label2 label2-medium`}>최신순</span>
      </Card>

      <div className={styles.layout}>
        <section className={styles.main} aria-label="요약 카드 목록">
          {posts.error ? (
            <ErrorView error={posts.error} title="게시글을 불러오지 못했습니다" onRetry={posts.reload} />
          ) : !shown ? (
            <Loading label="게시글을 불러오는 중입니다" />
          ) : shown.items.length === 0 ? (
            <Empty
              title={query.category ? '이 카테고리에는 게시글이 없습니다' : '요약할 게시글이 없습니다'}
              description="게시글을 먼저 작성해 주세요."
              action={
                query.category ? (
                  <Button to="/summaries">전체 요약으로</Button>
                ) : (
                  <Button variant="primary" icon="edit" to="/posts/new">
                    새 게시글 작성
                  </Button>
                )
              }
            />
          ) : (
            <>
              <ul className={`${styles.list} ${posts.loading ? styles.stale : ''}`} aria-busy={posts.loading}>
                {shown.items.map((post) => (
                  <SummaryCard
                    key={post.id}
                    post={post}
                    entry={entries[post.id]}
                    onRequest={() => request(post.id)}
                    onReload={() => load(post.id, { force: true })}
                  />
                ))}
              </ul>
              <div className={styles.pager}>
                <span className={`${styles.muted} label2`}>
                  전체 {shown.totalElements.toLocaleString()}개 중 {(query.page - 1) * query.size + 1}–
                  {(query.page - 1) * query.size + shown.items.length}
                </span>
                <Pagination
                  page={query.page}
                  totalPages={shown.totalPages}
                  hrefFor={(page) => `/summaries${buildListQuery({ ...query, page }, SIZES)}`}
                  label="요약 페이지 이동"
                />
              </div>
            </>
          )}
        </section>
        <SideTips />
      </div>
    </Page>
  )
}
