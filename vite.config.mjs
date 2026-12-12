import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { winterSeedsApi } from './server/vite-plugin-api.mjs';

export default defineConfig({
  plugins: [react(), winterSeedsApi()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // The preview environment reverse-proxies the Vite dev server under a
    // dynamically-generated host; allow that host through.
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
