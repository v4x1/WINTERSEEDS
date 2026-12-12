import React from 'react';
import { Link, useRoute, isActive, routes } from '../lib/router.jsx';
import { Logo } from './Logo.jsx';
import { SnowCanvas } from './SnowCanvas.jsx';
import { SITE_CONFIG } from '../config/site.js';
import { useReducedMotion, setReducedMotion } from '../lib/motion.js';

export function Layout({ children }) {
  const path = useRoute();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [reduced] = useReducedMotion();

  React.useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  const labelFor = (routePath) => routes.find((r) => r.path === routePath)?.name ?? routePath;

  return (
    <div className="layout">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SnowCanvas />
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="site-logo-link" aria-label="Winter Seeds — home">
            <Logo />
          </Link>
          <nav className="site-nav" aria-label="Main">
            <ul>
              {SITE_CONFIG.nav.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={isActive(path, item.to) ? 'is-active' : ''}
                    aria-current={isActive(path, item.to) ? 'page' : undefined}
                    aria-label={item.label}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="menu-toggle-bar" aria-hidden="true" />
            <span className="menu-toggle-bar" aria-hidden="true" />
            <span className="menu-toggle-bar" aria-hidden="true" />
          </button>
        </div>
        <nav
          className="mobile-nav"
          id="mobile-nav"
          aria-label="Mobile"
          data-open={menuOpen ? 'true' : 'false'}
        >
          <ul>
            {SITE_CONFIG.nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={isActive(path, item.to) ? 'is-active' : ''}
                  aria-current={isActive(path, item.to) ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main" tabIndex={-1} className="site-main">
        {children}
      </main>

      <footer className="site-footer">
        <p className="footer-line">
          <span className="site-footer-name">{SITE_CONFIG.name}</span>
          <span aria-hidden="true" className="footer-dot">·</span>
          <span>{SITE_CONFIG.tagline}</span>
        </p>
        <div className="footer-controls">
          <button
            type="button"
            className="motion-toggle"
            aria-pressed={reduced}
            onClick={() => setReducedMotion(!reduced)}
            title="Reduce or restore animation"
          >
            <span aria-hidden="true" className="motion-toggle-dot" />
            {reduced ? 'Motion off' : 'Motion on'}
          </button>
        </div>
      </footer>
    </div>
  );
}
