import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The API (server/, :4000) answers /sitemap.xml from the database and, in the
// production-like preview, also serves /blog pages with per-post head tags.
const API = 'http://localhost:4000'

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: "all",
    // /blog stays client-rendered in dev; only the sitemap needs the server.
    proxy: {
      '/sitemap.xml': API,
    },
  },
  // npm run build && npm run preview (:4173) with the API running: the same
  // routing nginx does in production (contract section 4).
  preview: {
    proxy: {
      '^/blog(/|$)': API,
      '/sitemap.xml': API,
      '/api': API,
      '/uploads': API,
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Split the React runtime into its own chunk so the entry stays small
        // and the vendor libs cache across app deploys (PK-16).
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})