import React from 'react';

/**
 * Full-body, blocky Minecraft character.
 *
 * The scene is built with `minecraft-skin-viewer` (three.js, dynamically
 * imported so the main bundle stays light). Skin artwork is shown as-is:
 * PNGs are never re-drawn, re-colored, or invented here.
 *
 * Behaviour:
 *   - `file` null  → renders a tasteful silhouette instead of a model.
 *     The default state for players whose skins are not supplied yet; drop
 *     the PNG in and point the map at it and the model appears.
 *   - `reduced`    → no idle arm movement; the model stays still.
 *   - `lazy`       → waits for the wrapper to enter the viewport before
 *     loading three.js (used on the public Story page so nothing heavy
 *     loads until it is needed).
 *
 * Nothing is rendered before a player is unlocked: the parent only mounts
 * this component when the reveal is open, so a skin can never appear
 * before its claim.
 */
export function MinecraftModel({ file, name = 'the valley', reduced = false, lazy = false, className = '' }) {
  const wrapperRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const viewerRef = React.useRef(null);
  const [visible, setVisible] = React.useState(!lazy);
  const [failed, setFailed] = React.useState(false);

  // Lazy mount: only load three.js once the wrapper is near the viewport.
  React.useEffect(() => {
    if (!lazy) return undefined;
    const node = wrapperRef.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazy]);

  React.useEffect(() => {
    if (!file || !visible) return undefined;
    let cancelled = false;

    const disposeViewer = () => {
      if (viewerRef.current) {
        try { viewerRef.current.dispose(); } catch { /* already disposed */ }
        viewerRef.current = null;
      }
    };

    (async () => {
      // Pre-flight the file before building the scene: a bad or missing
      // skin must never surface as a blank canvas.
      const ok = await new Promise((resolve) => {
        const probe = new Image();
        probe.onload = () => resolve(true);
        probe.onerror = () => resolve(false);
        probe.src = file;
      });
      if (cancelled) return;
      if (!ok) {
        setFailed(true);
        return;
      }

      try {
        const { default: MinecraftSkinViewer } = await import('minecraft-skin-viewer');
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const viewer = new MinecraftSkinViewer({ canvas, animate: !reduced });
        viewerRef.current = viewer;
        // dontFailOver = true: never swap in a random Steve/Alex. The probe
        // above already verified the file, so a failure means a broken file.
        viewer.loadSkin(file, undefined, true);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      disposeViewer();
    };
  // reduced is toggled in place below, not by rebuilding the scene.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, visible]);

  // Reduced-motion changes after mount: toggle idle animation in place.
  React.useEffect(() => {
    if (viewerRef.current) {
      try { viewerRef.current.setAnimated(!reduced); } catch { /* not ready */ }
    }
  }, [reduced, visible]);

  const showSilhouette = !file || failed;

  return (
    <div className={`minecraft-model ${className}`} ref={wrapperRef} role="img" aria-label={showSilhouette ? `Silhouette of ${name}` : `3D model of ${name}`}>
      {showSilhouette ? (
        <span className="model-silhouette" aria-hidden="true">
          <Silhouette />
          <span className="model-silhouette-label" aria-hidden="true">Skin not supplied yet</span>
        </span>
      ) : (
        <canvas
          ref={canvasRef}
          className="model-canvas"
          aria-hidden="true"
          role="presentation"
          data-state={visible ? 'ready' : 'pending'}
        />
      )}
    </div>
  );
}

/**
 * The silhouette: a blocky, pixel-styled humanoid. It carries no skin
 * details — it exists so a missing file never breaks the layout, and it
 * keeps every player's identity sealed until their skin is supplied.
 */
function Silhouette() {
  return (
    <svg
      viewBox="0 0 44 88"
      className="silhouette-svg"
      shapeRendering="crispEdges"
      focusable="false"
    >
      <g fill="currentColor">
        <rect x="13" y="4" width="18" height="14" />
        <rect x="17" y="0" width="10" height="4" />
        <rect x="14" y="18" width="16" height="2" />
        <rect x="13" y="20" width="18" height="20" />
        <rect x="7" y="20" width="6" height="20" />
        <rect x="31" y="20" width="6" height="20" />
        <rect x="7" y="38" width="6" height="4" />
        <rect x="31" y="38" width="6" height="4" />
        <rect x="14" y="42" width="8" height="18" />
        <rect x="22" y="42" width="8" height="18" />
        <rect x="14" y="60" width="8" height="22" />
        <rect x="22" y="60" width="8" height="22" />
      </g>
    </svg>
  );
}
