import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { getCategories, insertCategory } from '../api/categories'
import { createPost, getPost, updatePost } from '../api/posts'
import { getSummary } from '../api/summary'
import { useAuth } from '../components/auth/context'
import CategoryCreate from '../components/CategoryCreate'
import { errorText } from '../components/format'
import { Page, PageHeader } from '../components/layout/Page'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { SelectField, TextArea, TextField } from '../components/ui/Field'
import { Empty, ErrorView, Loading } from '../components/ui/Status'
import useRequest from '../components/useRequest'
import styles from './PostForm.module.css'

// 서버 검증과 같은 제한
const LIMIT = { title: 200, content: 12000, referenceUrl: 2048 }

function validate(form, original) {
  const errors = {}
  if (!form.categoryId) errors.categoryId = '카테고리를 골라 주세요.'
  const title = form.title.trim()
  if (!title) errors.title = '제목을 입력해 주세요.'
  else if (title.length > LIMIT.title) errors.title = `제목은 ${LIMIT.title}자까지 쓸 수 있습니다.`
  if (!form.content.trim()) errors.content = '본문을 입력해 주세요.'
  else if (form.content.length > LIMIT.content) errors.content = `본문은 ${LIMIT.content.toLocaleString()}자까지 쓸 수 있습니다.`
  const url = form.referenceUrl.trim()
  if (url) {
    if (url.length > LIMIT.referenceUrl) errors.referenceUrl = `주소는 ${LIMIT.referenceUrl.toLocaleString()}자까지 쓸 수 있습니다.`
    else if (!/^https?:\/\/\S+$/i.test(url)) errors.referenceUrl = 'http:// 또는 https:// 로 시작하는 주소를 입력해 주세요.'
  } else if (original?.referenceUrl) {
    // 서버의 수정 API 는 빈 값을 "바꾸지 않음"으로 처리해서 링크를 지울 수 없다
    errors.referenceUrl = '이미 등록된 참고 링크는 지울 수 없습니다. 다른 주소로 바꿀 수만 있습니다.'
  }
  return errors
}

const counter = (value, max) => `${value.length.toLocaleString()} / ${max.toLocaleString()}`

function PostFormBody({ mode, original, member, initialCategory }) {
  const navigate = useNavigate()
  const categories = useRequest('categories', () => getCategories())
  const [form, setForm] = useState(() => ({
    categoryId: original?.category?.id ? String(original.category.id) : (initialCategory ?? ''),
    title: original?.title ?? '',
    content: original?.content ?? '',
    referenceUrl: original?.referenceUrl ?? '',
  }))
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  // 수정 화면: 저장된 요약이 있으면 제목·본문을 바꿀 때 지워진다고 알려 준다. 못 읽어도 수정에는 지장이 없다
  const summary = useRequest(`summary:${original?.id ?? 'new'}`, (signal) =>
    original ? getSummary(original.id, { signal }) : Promise.resolve(null),
  )
  const textChanged = original && (form.title.trim() !== original.title || form.content !== original.content)

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(form, original)
    setErrors(found)
    if (Object.keys(found).length) {
      // 에러 표시가 그려진 뒤 첫 번째 잘못된 칸으로 커서를 옮긴다
      setTimeout(() => event.target.querySelector('[aria-invalid="true"]')?.focus())
      return
    }

    const values = {
      categoryId: Number(form.categoryId),
      title: form.title.trim(),
      content: form.content,
      referenceUrl: form.referenceUrl.trim() || null,
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      if (mode === 'create') {
        const created = await createPost({ ...values, authorId: member.id })
        navigate(`/posts/${created.id}`, { replace: true })
      } else {
        // 바뀐 필드만 보낸다. 바뀐 것이 없으면 요청 없이 돌아간다
        const changed = {}
        if (values.categoryId !== original.category?.id) changed.categoryId = values.categoryId
        if (values.title !== original.title) changed.title = values.title
        if (values.content !== original.content) changed.content = values.content
        if (values.referenceUrl && values.referenceUrl !== original.referenceUrl) changed.referenceUrl = values.referenceUrl
        if (Object.keys(changed).length) await updatePost(original.id, changed)
        navigate(`/posts/${original.id}`, { replace: true })
      }
    } catch (err) {
      setSubmitError(errorText(err))
      setSubmitting(false)
    }
  }

  const cancelTo = mode === 'create' ? '/posts' : `/posts/${original.id}`

  return (
    <Card as="form" padding="lg" className={styles.form} onSubmit={handleSubmit} noValidate>
      <Alert>{submitError}</Alert>

      <SelectField
        label="카테고리"
        value={form.categoryId}
        onChange={update('categoryId')}
        error={errors.categoryId}
        hint={categories.error ? '카테고리를 불러오지 못했습니다. 새로고침해 주세요.' : undefined}
        required
        disabled={categories.loading || !!categories.error}
      >
        <option value="">{categories.loading ? '불러오는 중…' : '카테고리 선택'}</option>
        {categories.data?.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectField>

      {categories.data ? (
        <div className={styles.categoryCreate}>
          <CategoryCreate
            existing={categories.data}
            onCreated={(category) => {
              categories.setData((list) => insertCategory(list, category))
              // 만든 카테고리를 바로 고른다. 이미 쓴 제목·본문은 그대로 둔다
              setForm((f) => ({ ...f, categoryId: String(category.id) }))
              setErrors((er) => ({ ...er, categoryId: undefined }))
            }}
          />
        </div>
      ) : null}

      <TextField
        label="제목"
        value={form.title}
        onChange={update('title')}
        error={errors.title}
        hint={counter(form.title.trim(), LIMIT.title)}
        placeholder="복습할 주제를 한 줄로 적어 주세요"
        size="lg"
        maxLength={LIMIT.title + 50}
        required
        autoFocus={mode === 'create'}
      />

      <TextArea
        label="본문"
        value={form.content}
        onChange={update('content')}
        error={errors.content}
        hint={counter(form.content, LIMIT.content)}
        placeholder="개념, 예시, 헷갈렸던 점을 정리해 두면 AI 요약과 퀴즈가 더 정확해집니다."
        rows={16}
        required
      />

      <TextField
        label="참고 링크"
        type="url"
        inputMode="url"
        value={form.referenceUrl}
        onChange={update('referenceUrl')}
        error={errors.referenceUrl}
        hint={mode === 'edit' && original?.referenceUrl ? '등록된 링크는 다른 주소로 바꿀 수만 있습니다.' : '선택 사항입니다. 공식 문서나 원문 주소를 넣어 주세요.'}
        placeholder="https://"
      />

      {textChanged && summary.data ? (
        <Alert tone="info">제목이나 본문을 바꾸면 이 글의 저장된 AI 요약이 지워집니다. 저장한 뒤 요약 노트에서 다시 요약할 수 있습니다.</Alert>
      ) : null}

      <div className={styles.actions}>
        <Button variant="ghost" size="lg" to={cancelTo} disabled={submitting}>
          취소
        </Button>
        <Button type="submit" variant="primary" size="lg" loading={submitting}>
          {mode === 'create' ? '게시글 등록' : '수정 저장'}
        </Button>
      </div>
    </Card>
  )
}

function EditLoader({ postId, member }) {
  const post = useRequest(`post:${postId}`, (signal) =>
    /^\d+$/.test(postId) ? getPost(postId, { signal }) : Promise.reject({ code: 'POST_NOT_FOUND' }),
  )
  if (post.loading) return <Loading label="게시글을 불러오는 중입니다" />
  if (post.error) {
    return post.error.code === 'POST_NOT_FOUND' ? (
      <Empty icon="alert" title="게시글을 찾을 수 없습니다" action={<Button to="/posts">목록으로 돌아가기</Button>} />
    ) : (
      <ErrorView error={post.error} onRetry={post.reload} />
    )
  }
  if (post.data.author?.id !== member.id) {
    return (
      <Empty
        icon="alert"
        title="수정할 수 없는 게시글입니다"
        description="내가 쓴 게시글만 수정할 수 있습니다."
        action={<Button to={`/posts/${postId}`}>게시글로 돌아가기</Button>}
      />
    )
  }
  return <PostFormBody mode="edit" original={post.data} member={member} />
}

export default function PostForm({ mode }) {
  const { member } = useAuth()
  const location = useLocation()
  const { postId } = useParams()
  // 목록에서 카테고리를 고른 채로 들어오면 그 카테고리를 미리 골라 둔다 (?category=3)
  const [searchParams] = useSearchParams()
  const initialCategory = /^\d+$/.test(searchParams.get('category') ?? '') ? searchParams.get('category') : undefined

  if (!member) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />

  return (
    <Page width="narrow">
      <PageHeader
        title={mode === 'create' ? '새 게시글 작성' : '게시글 수정'}
        description={mode === 'create' ? '오늘 공부한 내용을 정리해 두고, 나중에 요약과 퀴즈로 다시 꺼내 보세요.' : undefined}
      />
      {mode === 'create' ? <PostFormBody mode="create" member={member} initialCategory={initialCategory} /> : <EditLoader postId={postId} member={member} />}
    </Page>
  )
}
