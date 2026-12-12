/**
 * Winter Seeds — the one easy-to-edit site configuration.
 *
 * Everything the site shows lives here. Edit these values and rebuild —
 * all pages (Story, Reveal, Chronicles, Join) read from SITE_CONFIG.
 *
 *   server.version   — shown on the Join page. Keep it in step with the server.
 *   server.address   — leave EMPTY for now. Once you know the address, set it
 *                      here (e.g. "winterseeds.example.com" or a full query
 *                      string like "winterseeds.example.com:25565"). The Join
 *                      page automatically shows a "coming soon" placeholder
 *                      with a disabled copy button while this is empty, and
 *                      the address with a live copy button once it is set.
 *   logo.src         — the supplied Winter Seeds logo artwork. The artwork is
 *                      shown as-is: never crop, stretch, rotate, or redesign
 *                      it. Replace this path when a better original is
 *                      supplied. The website name is still displayed as text
 *                      wherever the site needs it (headings, footer, nav).
 */

export const SITE_CONFIG = {
  name: 'Winter Seeds',
  tagline: 'A vanilla SMP roleplay server.',
  logo: {
    // The supplied logo artwork (do not crop, stretch, or redesign it).
    src: '/assets/brand/winter-seeds-logo.png',
    // The glow-tinted variant of the same artwork — available for hero use.
    glow: '/assets/brand/winter-seeds-logo-glow.png',
    alt: 'Winter Seeds logo',
  },
  server: {
    type: 'Vanilla SMP roleplay',
    version: '26.4',
    address: '', // ← edit this when the server address is known. Empty = "coming soon" state.
  },
  nav: [
    { label: 'Story', to: '/' },
    { label: 'Reveal', to: '/reveal' },
    { label: 'Chronicles', to: '/chronicles' },
    { label: 'Join', to: '/join' },
  ],
};

export default SITE_CONFIG;
