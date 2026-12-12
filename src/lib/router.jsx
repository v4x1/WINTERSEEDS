/**
 * A deliberately tiny history router (4 routes). No third-party router —
 * the site stays honest and small.
 */
import React from 'react';

export const routes = [
  { path: '/', name: 'Story', title: 'Winter Seeds — The Story' },
  { path: '/reveal', name: 'Reveal', title: 'Winter Seeds — Reveal' },
  { path: '/chronicles', name: 'Chronicles', title: 'Winter Seeds — Chronicles' },
  { path: '/join', name: 'Join', title: 'Winter Seeds — Join' },
];

export function currentPath() {
  const p = window.location.pathname.replace(/\/+$/, '') || '/';
  return routes.some((r) => r.path === p) ? p : '/';
}

export function navigate(to) {
  const current = currentPath();
  if (to === current) return;
  window.history.pushState({}, '', to);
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

export function Link({ to, className, ariaCurrent, children, ...rest }) {
  const path = useRoute();
  const active = isActive(path, to);
  return (
    <a
      href={to}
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
