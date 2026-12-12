/**
 * Resolve a root-relative public asset path (e.g. "assets/brand/logo.png")
 * against the configured base path. In dev the base is '/'; on GitHub Pages
 * the project site lives under '/<repo>/', so a bare '/assets/...' path would
 * escape the subpath and 404. Accepts URLs/data URLs and returns them as-is.
 */
const BASE = import.meta.env.BASE_URL ?? '/';

export function assetUrl(path) {
  if (!path) return path;
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
  return `${BASE}${path.replace(/^\/+/, '')}`;
}
