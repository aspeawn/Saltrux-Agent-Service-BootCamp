import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import './tokens.css'
import './index.css'
import AuthProvider from './components/auth/AuthProvider'
import { initTheme } from './components/theme'
import router from './router'

// 첫 화면이 그려지기 전에 테마를 정해 깜빡임을 막는다.
initTheme()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
)
