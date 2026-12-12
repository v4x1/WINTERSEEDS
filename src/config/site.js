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
 *   logo.src         — the supplied Winter Seeds logo. The repo currently ships
 *                      no logo file; the component falls back to a pixel-styled
 *                      wordmark until you drop the logo at that path. Replace
 *                      it with the original asset — never crop, stretch, or
 *                      redesign it.
 */

export const SITE_CONFIG = {
  name: 'Winter Seeds',
  tagline: 'A vanilla SMP roleplay server.',
  logo: {
    // Replace with the supplied logo (do not crop/stretch it — it is shown as-is).
    src: '/assets/winter-seeds-logo.png',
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
