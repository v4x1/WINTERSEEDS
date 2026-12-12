import React from 'react';
import { Link } from '../lib/router.jsx';
import { fetchPublicStory } from '../lib/story.js';
import { renderMarkup } from '../lib/markup.jsx';
import { SITE_CONFIG } from '../config/site.js';
import { skinFor } from '../config/skins.js';
import { assetUrl } from '../lib/assets.js';
import { MinecraftModel } from '../ui/MinecraftModel.jsx';
import { useReducedMotion } from '../lib/motion.js';

export function StoryPage() {
  const [reduced] = useReducedMotion();
  const [state, setState] = React.useState({ phase: 'loading', story: null, error: false });

  const load = React.useCallback(async () => {
    setState({ phase: 'loading', story: null, error: false });
    try {
      const story = await fetchPublicStory();
      setState({ phase: 'ready', story, error: false });
    } catch {
      setState({ phase: 'error', story: null, error: true });
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const cameo = skinFor('gold');
  const cameoFile = assetUrl(cameo.file);

  return (
    <article className="story-page">
      <header className="hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-silhouettes" aria-hidden="true">
          <svg viewBox="0 0 120 64" className="hero-silhouette-band">
            <g fill="#050b14">
              <rect x="6" y="10" width="9" height="8" />
              <rect x="5" y="18" width="11" height="16" />
              <rect x="4" y="34" width="4" height="30" />
              <rect x="11" y="34" width="4" height="30" />
              <rect x="42" y="4" width="11" height="9" />
              <rect x="41" y="13" width="13" height="19" />
              <rect x="40" y="32" width="5" height="32" />
              <rect x="48" y="32" width="5" height="32" />
              <rect x="82" y="12" width="8" height="7" />
              <rect x="81" y="19" width="10" height="14" />
              <rect x="80" y="33" width="4" height="31" />
              <rect x="86" y="33" width="4" height="31" />
            </g>
          </svg>
        </div>
        <div className="hero-inner">
          <p className="hero-kicker">A vanilla SMP roleplay server</p>
          <h1 className="sr-only">Winter Seeds</h1>
          <img
            src={assetUrl(SITE_CONFIG.logo.src)}
            alt=""
            role="presentation"
            className="hero-logo"
            loading="eager"
            decoding="async"
          />
          <p className="hero-tagline">
            The valley has not seen spring in a long time. The story is not over.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/reveal">
              Claim your page
            </Link>
            <Link className="btn btn-ghost" to="/join">
              Join the server
            </Link>
          </div>
          <p className="hero-note">
            A shared story first — then private pages, one for every player in the valley.
          </p>
        </div>
      </header>

      <section className="story-body" aria-labelledby="story-heading">
        <h2 id="story-heading" className="story-heading">
          The shared story
        </h2>

        {state.phase === 'loading' ? (
          <div className="story-skeleton" role="status" aria-label="Loading the story">
            <div className="skeleton-line skeleton-title" aria-hidden="true" />
            <div className="skeleton-line" aria-hidden="true" />
            <div className="skeleton-line" aria-hidden="true" />
            <div className="skeleton-line skeleton-short" aria-hidden="true" />
            <span className="sr-only">Loading the story…</span>
          </div>
        ) : null}

        {state.phase === 'error' ? (
          <div className="error-state" role="alert">
            <p>The valley is quiet — the story could not be reached.</p>
            <button type="button" className="btn btn-ghost" onClick={load}>
              Try again
            </button>
          </div>
        ) : null}

        {state.phase === 'ready' && state.story ? (
          <>
            <p className="story-standfirst">{state.story.standfirst}</p>
            <div className="story-paragraphs">
              {state.story.paragraphs.map((p, i) => {
                const isFinal = i === state.story.paragraphs.length - 1;
                return (
                  <p
                    key={i}
                    className={`story-paragraph${isFinal ? ' story-paragraph--final' : ''}`}
                  >
                    {renderMarkup(p, `sp-${i}-`)}
                  </p>
                );
              })}
            </div>
          </>
        ) : null}
      </section>

      <section className="supporting" aria-label="A supporting character">
        <div className="supporting-panel">
            <div className="supporting-figure">
              <MinecraftModel
                file={cameoFile}
                name="Gold"
                reduced={reduced}
                lazy
                className="supporting-model"
              />
            </div>
            <div className="supporting-copy">
              <p className="supporting-kicker">A supporting character</p>
              <h2 className="supporting-name">Gold</h2>
              <p className="supporting-note">
                Gold heard both sides&rsquo; plans but never joined the alliance. Before disappearing from the valley,
                he passed Vax a damaged map — a path to the First Seed that Murad&rsquo;s forces didn&rsquo;t know.
              </p>
              <p className="supporting-tag">
                Gold has no page and no code. He is the valley, not a reveal.
              </p>
            </div>
        </div>
      </section>

      <section className="next-steps" aria-label="Next">
        <h2 className="next-steps-heading">Continue the story</h2>
        <div className="next-steps-grid">
          <Link to="/reveal" className="next-step next-step--reveal">
            <span className="next-step-kicker">Step 01</span>
            <span className="next-step-title">Claim your page</span>
            <span className="next-step-text">
              A one-time code opens a private page — one for every player in the valley.
            </span>
            <span className="next-step-cta" aria-hidden="true">→</span>
          </Link>
          <Link to="/join" className="next-step">
            <span className="next-step-kicker">Step 02</span>
            <span className="next-step-title">Join the server</span>
            <span className="next-step-text">
              Type, version and address of the Winter Seeds server.
            </span>
            <span className="next-step-cta" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </article>
  );
}
