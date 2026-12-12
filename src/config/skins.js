/**
 * Winter Seeds — the skin map.
 *
 * ONE editable file that ties each player from the story roster
 * (content/winter-seeds.content.mjs) to their supplied Minecraft skin artwork.
 *
 * How to use it —
 *   - Add or point a `file` at a `/assets/skins/*.png` file and the reveal
 *     page (or the Gold cameo) automatically renders that player as a full-body
 *     3D Minecraft character.
 *   - Leave `file: null` and the page shows a tasteful silhouette instead.
 *     Drop the correct PNG into `public/assets/skins/` and set `file` — the
 *     model appears with no other changes.
 *   - Skin artwork is NEVER invented, re-drawn, or re-colored here. Only the
 *     supplied PNGs (from the players' own skins) are allowed.
 *
 * `cameoOnly` marks Gold: he is a supporting character, never a reveal model.
 * His skin may appear as a supporting cameo on the public Story page, but is
 * never rendered beside a personal reveal.
 */

export const PLAYER_SKINS = {
  // Code-having players — these get personal reveals.
  murad:  { file: null },                                    // silhouette until artwork is supplied
  vax:    { file: '/assets/skins/vax.png' },
  pedro:  { file: null },
  ishaq:  { file: null },
  khaled: { file: null },
  sky:    { file: null },
  yunus:  { file: null },
  aboodi: { file: null },

  // Supporting characters — no codes, no reveals, never a personal page.
  gold:   { file: '/assets/skins/gold.png', cameoOnly: true },
};

/**
 * Look up the skin entry for a player slug.
 * Returns { file, cameoOnly } — file is null when no artwork is supplied yet.
 */
export function skinFor(slug) {
  const entry = PLAYER_SKINS[slug];
  if (!entry) return { file: null, cameoOnly: false };
  return { file: entry.file ?? null, cameoOnly: Boolean(entry.cameoOnly) };
}
