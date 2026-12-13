import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // In dev, send API calls to the Express backend. The browser only ever talks to
    // one origin, the same as in production where Express serves the built React app.
    proxy: {
      // set API_PROXY_TARGET to point at a backend on another port
      '/api': process.env.API_PROXY_TARGET || 'http://localhost:8080',
    },
  },
})
