import { createBrowserRouter } from 'react-router'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import PostDetail from './pages/PostDetail'
import PostForm from './pages/PostForm'
import PostList from './pages/PostList'
import Quizzes from './pages/Quizzes'
import Signup from './pages/Signup'
import Summaries from './pages/Summaries'

// 라우트 목록은 docs/PLAN.md 의 "라우트" 표와 같다.
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/login', element: <Login /> },
      { path: '/signup', element: <Signup /> },
      { path: '/posts', element: <PostList /> },
      { path: '/posts/new', element: <PostForm mode="create" /> },
      { path: '/posts/:postId', element: <PostDetail /> },
      { path: '/posts/:postId/edit', element: <PostForm mode="edit" /> },
      { path: '/summaries', element: <Summaries /> },
      { path: '/quizzes', element: <Quizzes /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default router
