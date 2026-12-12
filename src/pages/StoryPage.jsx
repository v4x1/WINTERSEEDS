import React from 'react';
import { Link } from '../lib/router.jsx';
import { fetchPublicStory } from '../lib/story.js';
import { renderMarkup } from '../lib/markup.jsx';
import { SITE_CONFIG } from '../config/site.js';

export function StoryPage() {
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

  return (
    <article className="story-page">
      <header className="hero">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="hero-inner">
          <p className="hero-kicker">A vanilla SMP roleplay server</p>
          <h1 className="hero-title">Winter Seeds</h1>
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
