import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/carve-out-app/' : '/',  // GitHub Pages in prod, root in dev
  build: {
    outDir: 'dist',
  },
}))
