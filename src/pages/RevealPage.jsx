import React from 'react';
import { Link } from '../lib/router.jsx';
import { renderMarkup } from '../lib/markup.jsx';
import { claimCode, fetchSessionStory } from '../lib/story.js';
import { useReducedMotion } from '../lib/motion.js';
import { MinecraftModel } from '../ui/MinecraftModel.jsx';
import { skinFor } from '../config/skins.js';
import { assetUrl } from '../lib/assets.js';

const SUSPENSE_STAGES = [
  'The Seed is listening…',
  'The thaw approaches…',
  'The gate is opening…',
];

export function RevealPage() {
  const [reduced] = useReducedMotion();
  // boot → code | story
  const [phase, setPhase] = React.useState('boot');
  const [code, setCode] = React.useState('');
  const [story, setStory] = React.useState(null); // {name, title, paragraphs}
  const [error, setError] = React.useState(null); // {kind:'invalid'|'already'|'error', message}
  const [stageIndex, setStageIndex] = React.useState(0);
  const stageTimer = React.useRef(null);
  const suspenseTimer = React.useRef(null);
  const inputRef = React.useRef(null);

  // Session check on mount.
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setPhase('boot');
      const result = await fetchSessionStory();
      if (cancelled) return;
      if (result.status === 'ok' && result.story) {
        setStory(result.story);
        setPhase('story');
        return;
      }
      if (result.status === 'error') {
        setError({ kind: 'error', message: 'The Seed is not reachable right now. Check your connection and try again.' });
      }
      setPhase('code');
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Clean up pending timers.
  React.useEffect(() => () => {
    clearTimeout(stageTimer.current);
    clearTimeout(suspenseTimer.current);
  }, []);

  // Focus the code input when it becomes available.
  React.useEffect(() => {
    if (phase === 'code') inputRef.current?.focus();
  }, [phase]);

  const beginSuspense = React.useCallback(() => {
    if (reduced) {
      setPhase('story');
      return;
    }
    setStageIndex(0);
    setPhase('suspense');
    clearTimeout(stageTimer.current);
    clearTimeout(suspenseTimer.current);
    let idx = 0;
    stageTimer.current = setInterval(() => {
      idx += 1;
      if (idx < SUSPENSE_STAGES.length) setStageIndex(idx);
    }, 850);
    suspenseTimer.current = setTimeout(() => {
      clearInterval(stageTimer.current);
      setPhase('story');
    }, 2350);
  }, [reduced]);

  const skipSuspense = React.useCallback(() => {
    clearInterval(stageTimer.current);
    clearTimeout(suspenseTimer.current);
    setStageIndex(0);
    setPhase('story');
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim() || phase === 'submitting') return;
    setError(null);
    setPhase('submitting');
    let result;
    try {
      result = await claimCode(code.trim());
    } catch {
      setError({ kind: 'error', message: 'The valley went quiet — the Seed could not be reached. Check your connection and try again.' });
      setPhase('code');
      return;
    }
    if (result.status === 'claimed' && result.story) {
      setStory(result.story);
      beginSuspense();
      return;
    }
    if (result.status === 'already_claimed') {
      setError({ kind: 'already', message: 'That code has already opened someone\u2019s door. Each code is for one player, once.' });
      setPhase('code');
      return;
    }
    if (result.status === 'invalid') {
      setError({ kind: 'invalid', message: 'That code doesn\u2019t open the Seed. Check the spelling and try again.' });
      setPhase('code');
      return;
    }
    setError({
      kind: 'error',
      message: result.message ?? 'The Seed could not be reached. Check your connection and try again.',
    });
    setPhase('code');
  };

  const replay = () => {
    if (!story) return;
    beginSuspense();
  };

  return (
    <section className="reveal-page" aria-label="Reveal your page">
      <header className="reveal-header">
        <p className="reveal-kicker">The Reveal</p>
        <h1 className="reveal-title">Open your private page</h1>
        <p className="reveal-sub">
          Each of the valley’s players carries a one-time code. Enter it to open the page
          written for you before the war ended.
        </p>
      </header>

      <div className="reveal-stage" data-phase={phase}>
        <div className="reveal-emblem-wrap" data-phase={phase} aria-hidden="true">
          <img
            className="reveal-emblem"
            src={assetUrl('assets/seed-emblem.png')}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
          />
          <div className="reveal-ring" aria-hidden="true" />
          <div className="reveal-ring reveal-ring--outer" aria-hidden="true" />
        </div>

        {phase === 'boot' ? (
          <div className="reveal-status" role="status" aria-live="polite">
            <span className="reveal-status-line">Listening for a door…</span>
          </div>
        ) : null}

        {phase === 'submitting' ? (
          <div className="reveal-status" role="status" aria-live="polite">
            <span className="reveal-status-line">Waking the Seed…</span>
          </div>
        ) : null}

        {phase === 'suspense' ? (
          <div className="reveal-status" role="status" aria-live="polite">
            <span className="reveal-status-line" key={stageIndex}>
              {SUSPENSE_STAGES[stageIndex]}
            </span>
            <button type="button" className="reveal-skip" onClick={skipSuspense}>
              Skip animation
            </button>
          </div>
        ) : null}

        {/* Code form */}
        {phase === 'code' || phase === 'submitting' ? (
          <form className="reveal-form" onSubmit={onSubmit} noValidate>
            <label className="reveal-label" htmlFor="reveal-code">
              One-time code
            </label>
            <div className="reveal-input-row">
              <input
                ref={inputRef}
                id="reveal-code"
                name="reveal-code"
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="WS-XXXX-XXXX"
                value={code}
                disabled={phase === 'submitting'}
                onChange={(e) => setCode(e.target.value)}
                aria-invalid={error?.kind === 'invalid' || error?.kind === 'already' ? true : undefined}
                aria-describedby={error ? 'reveal-error' : undefined}
                className="reveal-input"
                data-state={error?.kind === 'invalid' ? 'error' : error?.kind === 'already' ? 'claimed' : undefined}
              />
              <button type="submit" className="btn btn-primary reveal-submit" disabled={phase === 'submitting' || !code.trim()}>
                {phase === 'submitting' ? 'Waking…' : 'Awaken the Seed'}
              </button>
            </div>
            <p className="reveal-hint">
              Codes are single-use. Once a code is claimed, it stays claimed — and the page
              stays bound to this browser.
            </p>
            <p className="reveal-instructions">
              If you do not have a code, your page lives in the shared story above the code —
              that is the whole point of the reveal.
            </p>

            <div aria-live="polite">
              {error ? (
                <p
                  id="reveal-error"
                  role="alert"
                  className={`reveal-error reveal-error--${error.kind}`}
                >
                  {error.message}
                </p>
              ) : null}
            </div>
          </form>
        ) : null}

        {/* Story */}
        {phase === 'story' && story ? (
          <div className="reveal-layout">
            <div className="reveal-model">
              <MinecraftModel
                file={assetUrl(skinFor(story.slug).file)}
                name={story.name}
                reduced={reduced}
                className="reveal-model-skin"
              />
            </div>
            <article className="story-card" aria-labelledby="reveal-story-title" aria-live="polite">
            <header className="story-card-header">
              <p className="story-kicker">Revealed</p>
              <h2 className="story-name" id="reveal-story-title">
                {story.name}
                <span className="story-name-sep" aria-hidden="true">—</span>
                <span className="story-name-title">{story.title}</span>
              </h2>
              <div className="story-divider" aria-hidden="true" />
            </header>
            <div className="story-paragraphs reveal-paragraphs">
              {story.paragraphs.map((para, i) => (
                <p key={i} className="story-paragraph" style={{ '--reveal-index': i }}>
                  {renderMarkup(para, `story-${i}-`)}
                </p>
              ))}
            </div>
            <footer className="story-card-footer">
              <button type="button" className="btn btn-ghost" onClick={replay}>
                Replay the reveal
              </button>
              <p className="story-note">
                This page is bound to this browser. Refresh anytime — the door stays open.
              </p>
            </footer>
            </article>
          </div>
        ) : null}
      </div>

      <Link className="reveal-back" to="/">
        ← Back to the shared story
      </Link>
    </section>
  );
}
