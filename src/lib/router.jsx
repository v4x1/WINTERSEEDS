/**
 * A deliberately tiny history router (4 routes). No third-party router —
 * the site stays honest and small.
 *
 * Base-aware: the deployed site may live under a subpath (e.g. GitHub Pages
 * project sites at /<repo>/), so all paths are computed relative to
 * Vite's injected BASE_URL ('/' for local dev).
 */
import React from 'react';

export const BASE = import.meta.env.BASE_URL ?? '/';

export const routes = [
  { path: '/', name: 'Story', title: 'Winter Seeds — The Story' },
  { path: '/reveal', name: 'Reveal', title: 'Winter Seeds — Reveal' },
  { path: '/chronicles', name: 'Chronicles', title: 'Winter Seeds — Chronicles' },
  { path: '/join', name: 'Join', title: 'Winter Seeds — Join' },
];

export function currentPath() {
  let p = window.location.pathname;
  if (BASE !== '/' && p.startsWith(BASE.replace(/\/+$/, ''))) {
    p = p.slice(BASE.replace(/\/+$/, '').length) || '/';
  }
  p = p.replace(/\/+$/, '') || '/';
  return routes.some((r) => r.path === p) ? p : '/';
}

export function navigate(to) {
  const current = currentPath();
  if (to === current) return;
  const base = BASE === '/' ? '' : BASE.replace(/\/+$/, '');
  const target = (base || '') + to;
  window.history.pushState({}, '', target);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export function useRoute() {
  const [path, setPath] = React.useState(currentPath());
  React.useEffect(() => {
    const onPop = () => {
      setPath(currentPath());
      document.title = titleFor(currentPath());
      const main = document.getElementById('main');
      main?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  return path;
}

export function titleFor(path) {
  const r = routes.find((r) => r.path === path) ?? routes[0];
  document.title = r.title;
  return r.title;
}

export function isActive(path, routePath) {
  return routePath === '/' ? path === '/' : path === routePath || path.startsWith(routePath + '/');
}

export function toHref(to) {
  const base = BASE === '/' ? '' : BASE.replace(/\/+$/, '');
  return (base || '') + to;
}

export function Link({ to, className, ariaCurrent, children, ...rest }) {
  const path = useRoute();
  const active = isActive(path, to);
  return (
    <a
      href={toHref(to)}
      className={className}
      aria-current={ariaCurrent === undefined ? (active ? 'page' : undefined) : ariaCurrent}
      data-active={active || undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let browser handle new-tab etc.
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
