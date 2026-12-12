import React from 'react';
import { useReducedMotion } from '../lib/motion.js';

/**
 * A subtle drifting snowfall. Pure canvas, `requestAnimationFrame`, no
 * third-party libraries, fully paused (and invisible) for reduced motion.
 */
export function SnowCanvas({ density = 70 }) {
  const canvasRef = React.useRef(null);
  const [reduced] = useReducedMotion();

  React.useEffect(() => {
    if (reduced) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let raf = 0;
    let flakes = [];
    let running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    resize();
    window.addEventListener('resize', resize);

    const makeFlakes = () => {
      const w = window.innerWidth;
      const target = reduced ? 0 : Math.min(density, 90);
      flakes = Array.from({ length: target }, () => ({
        x: Math.random() * w,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.9 + 0.6,
        speed: Math.random() * 0.5 + 0.25,
        drift: Math.random() * 0.6 + 0.15,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.55 + 0.2,
      }));
    };
    makeFlakes();

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      for (const f of flakes) {
        f.y += f.speed * dpr;
        f.phase += 0.008;
        f.x += Math.sin(f.phase) * f.drift * dpr * 0.4;
        if (f.y > h + 6 * dpr) {
          f.y = -6 * dpr;
          f.x = Math.random() * w;
        }
        if (f.x > w + 6 * dpr) f.x = -6 * dpr;
        if (f.x < -6 * dpr) f.x = w + 6 * dpr;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(222, 238, 255, ${f.alpha})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduced, density]);

  if (reduced) return null;
  return <canvas ref={canvasRef} aria-hidden="true" className="snow-canvas" />;
}
