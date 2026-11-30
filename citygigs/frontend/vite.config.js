import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // while developing, /api calls go to the local backend (npm run dev in the project folder)
  server: { proxy: { '/api': 'http://localhost:8000' } },
})
