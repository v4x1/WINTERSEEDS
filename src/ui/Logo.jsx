import React from 'react';
import { SITE_CONFIG } from '../config/site.js';
import { assetUrl } from '../lib/assets.js';

/**
 * The site logo.
 *
 * The supplied artwork (public/assets/brand/winter-seeds-logo.png) IS the
 * brand — shown as-is, never cropped, stretched, rotated, or redesigned.
 * `SITE_CONFIG.logo.src` points at it; replace that file or that path to
 * swap in a newer original.
 *
 * The typed wordmark fallback only renders if the artwork itself cannot be
 * loaded (e.g. a missing file), so the site still looks finished. In that
 * path the name appears as text and the artwork is left untouched.
 */
export function Logo({ className = '' }) {
  const [failed, setFailed] = React.useState(false);
  const src = assetUrl(SITE_CONFIG.logo.src);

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
        alt=""
        role="presentation"
        className="site-logo"
        onError={() => setFailed(true)}
        loading="eager"
        decoding="async"
      />
    </span>
  );
}
