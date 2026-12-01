import { Page } from '../components/layout/Page'
import Button from '../components/ui/Button'
import { Empty } from '../components/ui/Status'

export default function NotFound() {
  return (
    <Page width="narrow">
      <Empty
        icon="alert"
        title="페이지를 찾을 수 없습니다"
        description="주소가 바뀌었거나 없는 페이지입니다."
        action={
          <Button variant="primary" to="/">
            홈으로 가기
          </Button>
        }
      />
    </Page>
  )
}
