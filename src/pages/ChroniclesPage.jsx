import React from 'react';
import { Link } from '../lib/router.jsx';

export function ChroniclesPage() {
  return (
    <section className="chronicles-page" aria-labelledby="chronicles-heading">
      <header className="page-header">
        <p className="page-kicker">Winter Seeds</p>
        <h1 className="page-title" id="chronicles-heading">Chronicles</h1>
        <p className="page-sub">
          Important events and story updates will appear here when there is something to record.
        </p>
      </header>

      <div className="empty-state" role="status">
        <svg className="empty-state-icon" viewBox="0 0 64 64" role="img" aria-hidden="true" focusable="false">
          {/* pixel scroll */}
          <rect x="12" y="10" width="40" height="6" fill="#8fd0ff" opacity="0.9" />
          <rect x="12" y="48" width="40" height="6" fill="#8fd0ff" opacity="0.9" />
          <rect x="16" y="16" width="32" height="32" fill="#14233a" />
          <rect x="20" y="20" width="24" height="2" fill="#4a678a" />
          <rect x="20" y="25" width="24" height="2" fill="#4a678a" />
          <rect x="20" y="30" width="24" height="2" fill="#4a678a" />
          <rect x="20" y="35" width="16" height="2" fill="#4a678a" />
          <rect x="20" y="40" width="24" height="2" fill="#4a678a" />
          <rect x="20" y="45" width="14" height="2" fill="#4a678a" />
        </svg>
        <h2 className="empty-state-title">No updates yet</h2>
        <p className="empty-state-text">
          Important events and story updates about the valley will appear here later.
          The war is still being told in the world of Winter Seeds — this page stays quiet until
          there is something real to record.
        </p>
        <Link className="btn btn-ghost" to="/">
          Back to the story
        </Link>
      </div>
    </section>
  );
}
