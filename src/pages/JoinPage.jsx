import React from 'react';
import { Link } from '../lib/router.jsx';
import { SITE_CONFIG } from '../config/site.js';

export function JoinPage() {
  const { server } = SITE_CONFIG;
  const address = String(server.address ?? '').trim();
  const hasAddress = address.length > 0;

  const [copied, setCopied] = React.useState(false);

  const copyAddress = async () => {
    if (!hasAddress) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be unavailable in insecure contexts — show feedback anyway.
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section className="join-page" aria-labelledby="join-heading">
      <header className="page-header">
        <p className="page-kicker">Winter Seeds</p>
        <h1 className="page-title" id="join-heading">Join the server</h1>
        <p className="page-sub">
          Winter Seeds is a vanilla SMP roleplay server. No plugins, no mods, no extra rules —
          just the valley and the war.
        </p>
      </header>

      <dl className="join-grid">
        <div className="join-card">
          <dt className="join-label">Server type</dt>
          <dd className="join-value">{server.type}</dd>
        </div>
        <div className="join-card">
          <dt className="join-label">Version</dt>
          <dd className="join-value">
            <span className="join-version">{server.version}</span>
          </dd>
        </div>
        <div className="join-card join-card--address">
          <dt className="join-label">Server address</dt>
          <dd className="join-value join-value--address">
            {hasAddress ? (
              <>
                <code className="join-address">{address}</code>
                <button
                  type="button"
                  className="btn btn-primary join-copy"
                  onClick={copyAddress}
                  aria-live="polite"
                  aria-label="Copy server address"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </>
            ) : (
              <>
                <span className="join-placeholder">Server address coming soon</span>
                <button type="button" className="btn btn-ghost join-copy" disabled aria-describedby="join-address-hint">
                  Copy
                </button>
              </>
            )}
          </dd>
          <p className="join-hint" id="join-address-hint">
            {hasAddress
              ? 'The address in this panel is managed in the site configuration.'
              : 'The address has not been set yet. Until it is, the server stays listed as coming soon.'}
          </p>
        </div>
      </dl>

      <p className="join-note">The story continues in the world of Winter Seeds.</p>

      <div className="join-back">
        <Link to="/" className="btn btn-ghost">
          ← Back to the shared story
        </Link>
      </div>
    </section>
  );
}
