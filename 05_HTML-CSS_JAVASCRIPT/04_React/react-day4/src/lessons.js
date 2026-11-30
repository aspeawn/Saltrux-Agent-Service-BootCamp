import Playground from './playground/Playground'
import { findMission } from './missions'

import Controlled from './chapters/ch12/12-1_Controlled'
import FormActions from './chapters/ch12/12-2_FormActions'
import UseActionStateExample from './chapters/ch12/12-3_UseActionState'
import CompareForms from './chapters/ch12/12-4_CompareForms'

import WriteRequests from './chapters/ch13/13-1_WriteRequests'
import UpdateList from './chapters/ch13/13-2_UpdateList'

import AuthContextExample from './chapters/ch14/14-1_AuthContext'
import RequireAuthExample from './chapters/ch14/14-2_RequireAuth'

const ch12 = 'chapters/ch12/'
const ch13 = 'chapters/ch13/'
const ch14 = 'chapters/ch14/'

const chapterList = [
  {
    title: '라이브 코딩',
    lessons: [
      { id: 'playground', label: '✏️', title: '연습장', component: Playground, files: ['playground/Playground.jsx'], bare: true },
    ],
  },
  {
    title: 'CHAPTER 12. 폼 처리 방식',
    lessons: [
      { id: '12-1', title: '제어 컴포넌트 다시 보기', component: Controlled, files: [ch12 + '12-1_Controlled.jsx'] },
      { id: '12-2', title: 'React 19 form Actions', component: FormActions, files: [ch12 + '12-2_FormActions.jsx'] },
      { id: '12-3', title: 'useActionState', component: UseActionStateExample, files: [ch12 + '12-3_UseActionState.jsx'] },
      { id: '12-4', title: '두 방식의 선택 기준', component: CompareForms, files: [ch12 + '12-4_CompareForms.jsx'] },
    ],
  },
  {
    title: 'CHAPTER 13. 쓰기 요청',
    lessons: [
      {
        id: '13-1',
        title: 'POST · PUT · DELETE',
        component: WriteRequests,
        files: [ch13 + '13-1_WriteRequests.jsx', ch13 + 'api/posts.js'],
      },
      {
        id: '13-2',
        title: '요청 이후의 목록 갱신',
        component: UpdateList,
        files: [ch13 + '13-2_UpdateList.jsx', ch13 + 'api/posts.js'],
      },
    ],
  },
  {
    title: 'CHAPTER 14. useContext와 화면 보호',
    lessons: [
      {
        id: '14-1',
        title: 'AuthContext · AuthProvider · useAuth',
        component: AuthContextExample,
        files: [ch14 + '14-1_AuthContext.jsx', ch14 + 'context/AuthContext.js', ch14 + 'context/AuthProvider.jsx'],
      },
      {
        id: '14-2',
        title: 'RequireAuth와 화면 보호',
        component: RequireAuthExample,
        files: [ch14 + '14-2_RequireAuth.jsx', ch14 + 'context/AuthContext.js', ch14 + 'context/AuthProvider.jsx'],
      },
    ],
  },
]

export const chapters = chapterList.map((chapter) => ({
  ...chapter,
  lessons: chapter.lessons.map((lesson) => ({
    ...lesson,
    mission: findMission(lesson.id),
  })),
}))

const allLessons = chapters.flatMap((chapter) =>
  chapter.lessons.map((lesson) => ({ ...lesson, chapterTitle: chapter.title })),
)

export const firstLessonId = '12-1'

export function findLesson(id) {
  return allLessons.find((lesson) => lesson.id === id)
}
