import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { getCategories } from '../api/categories'
import { getPosts } from '../api/posts'
import CategoryChips from '../components/CategoryChips'
import Icon from '../components/Icon'
import { Page, PageHeader } from '../components/layout/Page'
import { buildListQuery, readListQuery } from '../components/listQuery'
import QuizCard from '../components/quiz/QuizCard'
import useSummaries from '../components/summary/useSummaries'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Pagination from '../components/ui/Pagination'
import { Empty, ErrorView, Loading } from '../components/ui/Status'
import useRequest from '../components/useRequest'
import styles from './Quizzes.module.css'

// 카드마다 퀴즈 목록을 따로 부르므로 한 페이지에 5개만 둔다
const SIZES = [5]

export default function Quizzes() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = readListQuery(searchParams, SIZES)
  const categories = useRequest('categories', () => getCategories())
  const posts = useRequest(`posts:${query.category}:${query.page}:${query.size}`, (signal) =>
    getPosts({ categoryId: query.category, page: query.page, size: query.size }, { signal }),
  )
  const shown = posts.data ?? posts.staleData
  // 저장된 요약은 카드에서 요약을 펼칠 때 읽는다 (먼저 떠올려 보게 하려고 접어 둔다)
  const { entries, load, request } = useSummaries()
  const [shuffleSeed, setShuffleSeed] = useState(null) // 화면 상태: 랜덤 퀴즈 모드

  return (
    <Page>
      <PageHeader
        eyebrow={<Badge tone="brand">ACTIVE RETRIEVAL LAB</Badge>}
        title="요약 및 복습 인출 퀴즈 센터"
        description="요약을 펼치기 전에 먼저 답을 떠올려 보세요. 답을 내면 AI 가 바로 채점하고 해설을 줍니다."
        actions={
          <Button
            variant={shuffleSeed ? 'primary' : 'secondary'}
            icon="shuffle"
            aria-pressed={!!shuffleSeed}
            onClick={() => setShuffleSeed((s) => (s ? null : Math.floor(Math.random() * 1e9) + 1))}
          >
            {shuffleSeed ? '랜덤 퀴즈 모드 켜짐' : '랜덤 퀴즈 모드'}
          </Button>
        }
      />

      <Card padding="sm" className={styles.filterBar}>
        <CategoryChips
          categories={categories}
          selected={query.category}
          allLabel="전체 보기"
          onSelect={(category) => setSearchParams(buildListQuery({ ...query, category, page: 1 }, SIZES))}
        />
        <span className={`${styles.sort} label2 label2-medium`}>최신 작성 노트 순</span>
      </Card>

      {shuffleSeed ? (
        <p className={`${styles.modeNote} label2`} role="status">
          <Icon name="shuffle" size={16} />
          카드 안의 문항 순서를 섞었습니다. 다시 누르면 원래 순서로 돌아갑니다.
        </p>
      ) : null}

      {posts.error ? (
        <ErrorView error={posts.error} title="게시글을 불러오지 못했습니다" onRetry={posts.reload} />
      ) : !shown ? (
        <Loading label="게시글을 불러오는 중입니다" />
      ) : shown.items.length === 0 ? (
        <Empty
          title={query.category ? '이 카테고리에는 게시글이 없습니다' : '퀴즈를 만들 게시글이 없습니다'}
          description="게시글을 먼저 작성해 주세요."
          action={
            query.category ? (
              <Button to="/quizzes">전체 보기</Button>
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
              <QuizCard
                key={post.id}
                post={post}
                summaryEntry={entries[post.id]}
                onRequestSummary={() => request(post.id)}
                onLoadSummary={(options) => load(post.id, options)}
                shuffleSeed={shuffleSeed}
              />
            ))}
          </ul>
          <div className={styles.pager}>
            <span className={`${styles.muted} label2`}>
              전체 {shown.totalElements.toLocaleString()}개 노트 중 {(query.page - 1) * query.size + 1}–
              {(query.page - 1) * query.size + shown.items.length}
            </span>
            <Pagination
              page={query.page}
              totalPages={shown.totalPages}
              hrefFor={(page) => `/quizzes${buildListQuery({ ...query, page }, SIZES)}`}
              label="퀴즈 페이지 이동"
            />
          </div>
        </>
      )}

      <Card padding="md" className={styles.science}>
        <span className={styles.scienceIcon} aria-hidden>
          <Icon name="check" size={18} />
        </span>
        <div>
          <p className={`${styles.scienceTitle} label1 label1-bold`}>인출 연습의 효과 (Retrieval Practice)</p>
          <p className={`${styles.scienceText} label2`}>
            요약을 다시 읽기만 하는 것보다, 머릿속에서 답을 직접 꺼내 써 볼 때 기억이 훨씬 오래 남습니다.
          </p>
        </div>
      </Card>
    </Page>
  )
}
