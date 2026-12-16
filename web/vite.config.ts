import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // No environment-sourced browser variables are needed for either build.
  envDir: false,
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: { '/api': { target: 'http://127.0.0.1:8130' } },
    fs: { deny: ['.env', '.env.*', '**/.git/**', '**/.local/**'] },
  },
  build: { chunkSizeWarningLimit: 750 },
})
