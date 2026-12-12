/**
 * Reduced-motion state for the whole site.
 *
 * The user can always turn motion off with the control in the footer
 * (and in the Reveal page). `prefers-reduced-motion` is honored too;
 * either source wins. The preference is stored locally (not tied to the
 * story — it's about how the site moves, not about the story).
 */
import React from 'react';

export const REDUCED_MOTION_KEY = 'winterseeds.reduce-motion';


export function readReducedMotion() {
  let stored = null;
  try {
    stored = localStorage.getItem(REDUCED_MOTION_KEY);
  } catch {
    stored = null;
  }
  if (stored === 'on') return true;
  if (stored === 'off') return false;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
  return false;
}

export function setReducedMotion(enabled) {
  try {
    localStorage.setItem(REDUCED_MOTION_KEY, enabled ? 'on' : 'off');
  } catch {
    /* private mode — ignore */
  }
  applyReducedMotion(enabled);
}

export function applyReducedMotion(enabled) {
  document.documentElement.setAttribute('data-reduce-motion', enabled ? 'true' : 'false');
  dispatchReducedMotion();
}

export function initReducedMotion() {
  applyReducedMotion(readReducedMotion());
}

export function dispatchReducedMotion() {
  window.dispatchEvent(new CustomEvent('winterseeds:motion'));
}

export function useReducedMotion() {
  // Lazy initializer so the first paint honors the preference.
  const [reduced, setReduced] = React.useState(readReducedMotion());
  React.useEffect(() => {
    const onChange = () => setReduced(readReducedMotion());
    window.addEventListener('winterseeds:motion', onChange);
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMq = () => setReduced(readReducedMotion());
    mq?.addEventListener?.('change', onMq);
    return () => {
      window.removeEventListener('winterseeds:motion', onChange);
      mq?.removeEventListener?.('change', onMq);
    };
  }, []);
  return [reduced, setReduced];
}

