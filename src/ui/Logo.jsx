import React from 'react';
import { SITE_CONFIG } from '../config/site.js';

/**
 * The site logo with a clearly-named, easy-to-replace asset reference.
 *
 * The supplied logo was not found in this repo (it is not committed). The
 * component tries `SITE_CONFIG.logo.src` first; if it fails to load, it
 * falls back to a pixel-styled wordmark so the site still looks finished
 * and intentional. Drop the real logo at that path (do NOT crop, stretch,
 * or redesign it) and the image takes over automatically.
 */
export function Logo({ className = '' }) {
  const [failed, setFailed] = React.useState(false);
  const src = SITE_CONFIG.logo.src;

  if (failed) {
    return (
      <span className={`logo-fallback ${className}`} aria-label={SITE_CONFIG.name}>
        <span className="logo-fallback-mark" aria-hidden="true"></span>
        <span className="logo-fallback-wordmark">{SITE_CONFIG.name}</span>
      </span>
    );
  }
  return (
    <span className={`logo-wrapper ${className}`}>
      <img
        src={src}
        alt={SITE_CONFIG.logo.alt}
        className="site-logo"
        onError={() => setFailed(true)}
        loading="eager"
        decoding="async"
      />
    </span>
  );
}
