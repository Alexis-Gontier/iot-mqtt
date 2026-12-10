import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { tsconfigPaths: true },
  server: {
    proxy: {
      '/mqtt': { target: 'https://localhost:8443', ws: true },
      '/mesures': { target: 'https://localhost:8443' },
      '/presence': { target: 'https://localhost:8443' },
    },
  },
})
