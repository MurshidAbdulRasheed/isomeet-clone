import { defineConfig } from 'vite'

// Serve the static HTML directly - no React needed for this clone
export default defineConfig({
  server: {
    port: 5173,
    host: true,
  },
})
