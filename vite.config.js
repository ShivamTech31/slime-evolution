import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  server: { fs: { deny: ['.env', '.env.*', '**/.git/**', '**/.audio/**', '**/mobile/**'] } },
  build: { chunkSizeWarningLimit: 650, rollupOptions: { output: { manualChunks: { three: ['three'] } } } },
})
