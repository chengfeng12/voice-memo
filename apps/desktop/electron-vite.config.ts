import { defineConfig } from 'electron-vite'
import path from 'path'

export default defineConfig({
  main: {
    build: {
      outDir: 'dist',
      rollupOptions: {
        input: path.resolve(__dirname, 'src/main.ts'),
      },
    },
  },
  preload: {
    build: {
      outDir: 'dist',
      rollupOptions: {
        input: path.resolve(__dirname, 'src/preload.ts'),
      },
    },
  },
})
