import { Link } from 'react-router'
import { getPosts } from '../api/posts'
import FeedbackCard from '../components/home/FeedbackCard'
import RecommendedQuiz from '../components/home/RecommendedQuiz'
import Icon from '../components/Icon'
import { Page } from '../components/layout/Page'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { Empty, ErrorView } from '../components/ui/Status'
import useRequest from '../components/useRequest'
import styles from './Home.module.css'

// 최근 피드백 카드 수. 카드마다 댓글 요청이 최대 2번 나가므로 작게 둔다.
const RECENT = 4

function Shortcut({ to, icon, tone, title, description, cta, badge }) {
  return (
    <Card as="li" interactive padding="none" className={styles.shortcut}>
      <Link to={to} className={styles.shortcutLink}>
        <div className={styles.shortcutTop}>
          <span className={`${styles.shortcutIcon} ${styles[tone]}`} aria-hidden>
            <Icon name={icon} size={22} />
          </span>
          {badge}
        </div>
        <h2 className={`${styles.shortcutTitle} heading1 heading1-bold`}>{title}</h2>
        <p className={`${styles.shortcutDesc} label1-reading`}>{description}</p>
        <span className={`${styles.shortcutCta} ${styles[tone]} label1 label1-bold`}>
          {cta}
          <span className={styles.arrow} aria-hidden>
            <Icon name="chevronRight" size={16} />
          </span>
        </span>
      </Link>
    </Card>
  )
}

export default function Home() {
  // 최근 글 목록 하나로 "총 N개 글"과 피드백 카드 둘 다 채운다
  const recent = useRequest('home:recent', (signal) => getPosts({ page: 1, size: RECENT }, { signal }))

  return (
    <Page>
      <Card as="section" padding="lg" className={styles.hero}>
        <h1 className={`${styles.heroTitle} title2 title2-bold`}>오늘의 복습과 지식 인출을 시작해 보세요</h1>
        <p className={`${styles.heroDesc} body1-reading`}>
          쌓아 둔 개념 노트를 AI 로 핵심만 요약하고, 바로 퀴즈로 꺼내 보며 장기 기억으로 옮기세요.
        </p>
      </Card>

      <ul className={styles.shortcuts}>
        <Shortcut
          to="/posts"
          icon="book"
          tone="brand"
          title="게시글 목록"
          description="카테고리별 기술 노트를 둘러보고, 새 복습 노트를 정리합니다."
          cta="아카이브 탐색"
          badge={recent.data ? <Badge>총 {recent.data.totalElements.toLocaleString()}개 글</Badge> : null}
        />
        <Shortcut
          to="/summaries"
          icon="sparkle"
          tone="positive"
          title="요약 노트"
          description="복잡한 글을 AI 가 세 줄로 줄여 줍니다. 빠르게 다시 떠올릴 때 좋습니다."
          cta="즉시 복습하기"
        />
        <Shortcut
          to="/quizzes"
          icon="quiz"
          tone="cautionary"
          title="요약 및 퀴즈 모음"
          description="단답형 퀴즈를 풀고 AI 채점과 해설로 약한 개념을 채웁니다."
          cta="퀴즈 세트 풀기"
        />
      </ul>

      <div className={styles.layout}>
        <section className={styles.feedback} aria-labelledby="feedback-title">
          <div className={styles.sectionHead}>
            <h2 id="feedback-title" className={`${styles.sectionTitle} heading2 heading2-bold`}>
              최근 토론 및 복습 피드백 중인 목록
            </h2>
            <Link to="/posts" className={`${styles.more} label2 label2-bold`}>
              전체 글 보기
              <Icon name="chevronRight" size={14} />
            </Link>
          </div>

          {recent.error ? (
            <ErrorView error={recent.error} title="최근 글을 불러오지 못했습니다" onRetry={recent.reload} />
          ) : recent.loading ? (
            <ul className={styles.feedbackList} aria-hidden>
              {Array.from({ length: 2 }, (_, i) => (
                <li key={i} className={styles.feedbackSkeleton} />
              ))}
            </ul>
          ) : recent.data.items.length === 0 ? (
            <Card padding="none">
              <Empty
                icon="comment"
                title="아직 게시글이 없습니다"
                description="첫 복습 노트를 쓰면 여기에 토론이 모입니다."
                action={
                  <Button variant="primary" icon="edit" to="/posts/new">
                    새 게시글 작성
                  </Button>
                }
              />
            </Card>
          ) : (
            <ul className={styles.feedbackList}>
              {recent.data.items.map((post) => (
                <FeedbackCard key={post.id} post={post} />
              ))}
            </ul>
          )}
        </section>

        <aside className={styles.side}>
          <RecommendedQuiz />
          <Card padding="md" className={styles.tip}>
            <h2 className={`${styles.tipTitle} label1 label1-bold`}>
              <Icon name="sparkle" size={16} />
              스마트 복습 팁
            </h2>
            <p className={`${styles.tipText} label1-reading`}>
              눈으로 다시 읽기보다, 질문을 보고 스스로 떠올리는 <strong>능동적 인출(Active Recall)</strong>이 기억을 훨씬 오래
              붙잡아 둡니다.
            </p>
          </Card>
        </aside>
      </div>
    </Page>
  )
}
