import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { winterSeedsApi } from './server/vite-plugin-api.mjs';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Base path for the deployed site:
 *   - Local dev / local `npm start`: '/' (served at the root).
 *   - GitHub Actions Pages deploy: BASE_PATH is set to the repo's project path
 *     (e.g. '/WINTERSEEDS/') so built assets resolve under the subpath.
 */
const BASE = process.env.BASE_PATH ?? '/';

/**
 * SPA fallback for static hosts (e.g. GitHub Pages): any unknown path gets
 * 404.html, which stashes the requested URL and redirects to the app root;
 * index.html's boot script restores the real path before the app renders,
 * so the four routes work on a fresh load.
 */
function spa404Fallback() {
  return {
    name: 'spa-404-fallback',
    closeBundle() {
      const root = BASE.endsWith('/') ? BASE : BASE + '/';
      const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Winter Seeds</title>
</head>
<body>
<script>
(function () {
  var full = location.pathname + location.search + location.hash;
  try { sessionStorage.setItem('winterseeds.redirect', full); } catch (e) {}
  location.replace('${root}');
})();
</script>
</body>
</html>
`;
      writeFileSync(resolve('dist', '404.html'), html);
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [react(), winterSeedsApi(), spa404Fallback()],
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
