import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
    test: {
    environment: 'jsdom',      // 브라우저 비슷한 환경에서 테스트
    setupFiles: './src/setupTests.js',
  },
})
