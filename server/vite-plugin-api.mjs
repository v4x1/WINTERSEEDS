/**
 * Vite dev-server plugin: serves the Winter Seeds API at /api/* from the
 * same origin as the dev server (cookies stay first-party, no CORS needed),
 * and blocks requests for private content/server files that live at the
 * repo root and must never be served over HTTP.
 *
 * In production, the same handler runs inside server/prod-server.mjs, which
 * only ever serves the built dist/ folder — the content module and all
 * server files are never on the wire.
 */
import { handleApi } from './api.mjs';

const PRIVATE_PREFIXES = ['/content/', '/server/', '/scripts/', '/.env', '/.git/', '/.seed-codes', '/.data/'];
const PRIVATE_EXACT = new Set(['/.env', '/.env.local', '/.env.example', '/package.json', '/vite.config.mjs', '/tsconfig.json', '/.gitignore', '/README.md']);

export function winterSeedsApi() {
  return {
    name: 'winter-seeds-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '').split('?')[0];
        if (PRIVATE_PREFIXES.some((p) => path.startsWith(p)) || PRIVATE_EXACT.has(path)) {
          res.statusCode = 404;
          res.setHeader('content-type', 'text/plain; charset=utf-8');
          res.end('Not found');
          return;
        }
        const url = new URL(req.url, 'http://localhost');
        if (!url.pathname.startsWith('/api/')) return next();
        try {
          await handleApi(req, res);
        } catch (err) {
          console.error('[winter-seeds-api] unhandled error:', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify({ status: 'error', message: 'Server error.' }));
          }
        }
      });
    },
  };
}
