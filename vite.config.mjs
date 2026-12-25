import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/gold-rate-today/',
  build: {
    outDir: 'build',
  },
})


