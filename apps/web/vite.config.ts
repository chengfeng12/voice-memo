import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const sharedSrc = path.resolve(__dirname, '../../packages/shared/src')

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // 将 shared 子路径直接指向 TypeScript 源码，绕过 CJS dist
      '@voice-memo/shared/constants': path.join(sharedSrc, 'constants/index.ts'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
