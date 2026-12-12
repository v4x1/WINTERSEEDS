# Winter Seeds

A dark-fantasy website for **Winter Seeds** — a **vanilla SMP roleplay
server**. Four destinations:

- **Story** — the shared introduction, visible to everyone before the reveal.
- **Reveal** — a one-time code opens a player's private page.
- **Chronicles** — the future home of events and story updates (empty by design).
- **Join** — server type, version, address (editable configuration).

The story continues in the server world. There are no plugins, mods, rules or
extra gameplay systems — just the valley and the war.

---

## Quick start

```bash
npm install
npm run dev        # → http://localhost:5173 (dev server + API, same origin)
```

Production:

```bash
npm run build
npm start          # serves dist/ + the API on port 8787 (default)
```

`npm run build` compiles the site; `npm start` serves the built frontend and
the API from the same origin (no CORS). Set `PORT` to change the port.

---

## Editing the content

### Story text — one editable module

**All story text lives in [`content/winter-seeds.content.mjs`](content/winter-seeds.content.mjs).**
Edit `publicStory` and `players[]` there — nothing is hard-coded in pages or components.

- Public story (visible to everyone) — the `publicStory` export.
- Private player stories — the `players[]` export. Only those with codes
  (**Murad, Vax, Pedro, Ishaq, Khaled, Sky, Yunus, Aboodi**) are in that list.
  Ahmed AD and Gold are supporting characters — never add them.

Inline markup is supported inside paragraphs: `**bold**` and `*italic*`.
Rendering is always React nodes — no HTML is injected.

Private stories are **never** sent to the browser. The frontend only receives
the public story (and a claimed player's story); the content module is only
read by the server, and never by the built frontend. Run `npm run build` after
editing — the server reads the content file live.

### Server configuration — one editable area

**Everything the site shows is edited in [`src/config/site.js`](src/config/site.js):**
server type, version (currently `26.4`), server address (currently `''`),
logo reference, nav. The Join page reads it at runtime — clear the address
and it shows a "Server address coming soon" placeholder with a disabled copy
button; set it and it shows the address with a working copy button.
Version lives next to it — keep them in step.

### Logo

The supplied logo is artwork-as-is — the site renders it **unmodified**
through `SITE_CONFIG.logo.src` (currently `/assets/brand/winter-seeds-logo.png`).
Never crop, stretch, rotate or redesign the artwork — replace the file or
the path to swap in a newer original. The website name ("Winter Seeds") is
still displayed as text wherever the site needs it (page titles, footer,
nav aria labels). A pixel-styled fallback only renders if the artwork itself
cannot load.

### Player skins — one editable map

Each code-having player gets a full-body, blocky 3D Minecraft character beside
their personal reveal story. One editable file ties the story roster to the
skin artwork:

**[`src/config/skins.js`](src/config/skins.js)** (`PLAYER_SKINS`) — one line per
player: `file: '/assets/skins/<player>.png'`, or `file: null` to show a
tasteful silhouette until the artwork is supplied. Drop the PNG into
`public/assets/skins/` and set its `file` — the model appears with no other
changes. Only the supplied PNGs are ever used — skins are never invented,
re-drawn or re-colored (and Gold's cameo uses the same rule).

- Code-having players (**Murad, Vax, Pedro, Ishaq, Khaled, Sky, Yunus, Aboodi**)
  get reveals — their skin renders only after the code is claimed. Until a
  skin is supplied, the reveal shows a tasteful silhouette.
- **Gold** is a supporting character: his skin appears only as a supporting
  cameo on the public Story page, never as a reveal model.
- Ahmed AD stays codeless and silhouette-free — he never appears on the site.

The 3D characters are built with
[`minecraft-skin-viewer`](https://www.npmjs.com/package/minecraft-skin-viewer)
(dynamically imported, so the main bundle stays light). Subtle idle movement
and optional gentle drag-to-rotate are built in; reduced-motion mode keeps the
models still. No models are rendered before their reveal is unlocked.

---

## Backend: codes, claims, sessions

### How it works

- **Codes are never stored in plaintext or in git.** They are seeded once, as
  salted hashes (`ws_*` in Supabase, `.data/` in the default local store).
- **Claims are atomic and single-use.** A claim marks the code claimed and
  creates a session in one transaction-like step (see
  `winterseeds_claim_session_schema` migration). The same code cannot be
  claimed twice — on another browser, via another request, or concurrently.
- **Sessions are persistent.** A successful claim sets an HttpOnly cookie
  (`ws_session`, SameSite=Lax, 1-year sliding expiry). Refreshing after a
  claim keeps the story available without re-entering the code.
- Each claimed story is bound to the claiming browser — not to anything else.
  Ahmed AD, Gold and the former member never get codes or pages.

### Two backends

| Backend | When | Storage |
| --- | --- | --- |
| **Local** (default) | No Supabase configured — dev, preview, self-hosted | `.data/codes.json` + `.data/sessions.json` + `.data/salt` (gitignored, `600`) |
| **Supabase** | `SUPABASE_URL` + `SUPABASE_ANON_KEY` set | `ws_codes`, `ws_sessions`, `ws_config` tables in the project |

Both backends keep the same contract (`claim(code)` and `session(token)`).
In production, prefer the Supabase backend — it is shared across deployments.
The raw browser never talks to the database directly; it only talks to the
same-origin `/api/*` endpoints (and all privileged work happens inside
SECURITY DEFINER RPCs — no service-role key is used anywhere).

In this sandbox, outbound network to Supabase is blocked, so the site defaults
to the local backend. To use Supabase, set the two env vars in an environment
that can reach it.

### Seeding codes

Plaintext codes live **outside the repo** (gitignored): `.seed-codes`.

```bash
# 1. create .seed-codes (gitignored) — one "slug=CODE" per line:
#    murad=WS-7K4M-2Q9R
#    vax=WS-3P8X-6N5C
#    ...one row per player, slugs = lowercase player slugs from the content module

# 2. seed the local backend (hashes only):
node scripts/seed-local.mjs

# 3. delete .seed-codes (hashes remain in .data/)
```

The Supabase side is seeded the same way (execute the INSERT with pgcrypto
`hmac` — see the `winterseeds_claim_session_schema` migration) — hashes only,
e.g. via the SQL editor.

---

## Project structure

```
content/winter-seeds.content.mjs   # all story text — the one editable module
src/config/site.js                 # the one editable site configuration
src/config/skins.js                # the one editable skin map (player → skin file)
src/                               # frontend (Vite + React)
src/pages/                         # Story · Reveal · Chronicles · Join
src/lib/                           # router, motion, markup, API client
src/ui/                            # Layout, Logo, MinecraftModel, SnowCanvas
public/assets/brand/               # supplied logo artwork (shown as-is)
public/assets/skins/               # supplied player skins (only where supplied)
server/api.mjs                     # /api handler (never shipped to the browser)
server/storage/                    # local + Supabase storage backends
server/prod-server.mjs             # production server (dist/ + /api)
scripts/seed-local.mjs             # code seeding (hashes only)
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Story — public story + CTAs to Reveal & Join |
| `/reveal` | Reveal — code → suspense → private story (with the player's 3D model beside it) |
| `/chronicles` | Chronicles — empty state (nothing invented) |
| `/join` | Join — type, version, address (copy when set) |

Every page has **loading / error states**. The site honors
`prefers-reduced-motion`, has a global motion toggle in the footer, and the
reveal suspense animation has a **Skip** control.
