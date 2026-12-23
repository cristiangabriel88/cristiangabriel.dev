# CLAUDE.md — project workflow

## ⚠️ After EVERY code change: run `npm run build`

The site has a build step. The **editable source** is `src/*.jsx`; the **served files**
are the root `*.js` (`app.js`, `chrome.js`, `pages.js`, `pixel-art.js`, `easter-eggs.js`,
`tweaks-panel.compiled.js`), which are **generated**.

So after changing any component code:

```
npm run build
```

This (1) recompiles `src/*.jsx` → root `*.js` and (2) re-stamps the `?v=` cache-busting
hashes in `index.html`. **The deployed site reads the root `*.js`, not `src/`** — if you
skip the build, your edits won't show up live.

- **Never hand-edit the root `*.js`** — they're overwritten by the build. Edit `src/*.jsx`.
- `npm run watch` — auto-rebuild on save while developing.
- `npm run verify` — fails if any root `*.js` is out of sync with its source.
- Plain-JS files are NOT part of the build and ARE edited directly:
  `site-content.js`, `sound.js`, `smooth-scroll.js`, `forest-adventure.js`.
- **Auto-build hook (local):** `.claude/settings.json` runs `.claude/build-on-jsx.js`
  after any `src/*.jsx` edit, so Claude Code sessions rebuild automatically. It is
  committed (shared across machines) and only fires inside Claude Code — if you edit `src/*.jsx`
  by hand in another editor, you still run `npm run build` yourself.
- Line endings are pinned to LF via `.gitattributes`; the build also forces LF output,
  so rebuilds are byte-stable and don't churn cache-busting hashes.

## AETHR concept project (`aethr/`)

`aethr/` is **generated** from `aethr-src/` (Vite + TypeScript + Three.js). Never hand-edit
`aethr/`; edit `aethr-src/` and run `cd aethr-src && npm run build`, then commit `aethr/`.
Netlify's root build does not rebuild it. See `aethr-src/README.md`.

## OFFGRID concept project (`offgrid/`)

`offgrid/` is **generated** from `offgrid-src/` (Vite + React + TypeScript + GSAP + Lenis).
Never hand-edit `offgrid/`; edit `offgrid-src/` and run `cd offgrid-src && npm run build`,
then commit `offgrid/`. Netlify's root build does not rebuild it. Photo sources and licences
are in `offgrid-src/IMAGE-CREDITS.md`. See `offgrid-src/README.md`.

## Deploy

`npm run build` ends by assembling **`dist/`** (`scripts/build-dist.js`): a copy of only
the runtime files (`index.html`, `404.html`, root `*.js`/`*.css`, `vendor/`, `resources/`,
`favicon.svg`, `robots.txt`, `sitemap.xml`, `feed.xml`, `_headers`, `_redirects`, the
project subfolders and `archive/old design/`). `dist/` is gitignored. Nothing outside it is
published, so `src/`, `scripts/`, notes and `node_modules/` stay private.

- **Deploy:** run `npm run build`, then drag the **`dist/`** folder onto Netlify.
  (`netlify.toml` also sets `publish = "dist"` for builds Netlify runs itself.)
- **New project folder?** Add it to `DIRS` in `scripts/build-dist.js`, or it won't ship.
- Redirects live in `_redirects`; headers (CSP, caching) in `_headers`.
- Image masters that are not served live in `assets-src/`; `scripts/convert-webp.js`
  turns them into the WebP files in `resources/images/`.
- `archive/old design/` is the 2023 site, linked from the "2023" entry of the About
  timeline. It is self-contained (its own `resources/`); keep it that way.

## Domain & sharing

- Canonical domain: **https://cristiangabriel.dev/** (custom domain on Netlify). All
  absolute URLs (canonical, OG/Twitter, JSON-LD, sitemap, robots) point here.
- React is self-hosted in `vendor/` (no CDN).
- Social/WhatsApp share card: `resources/images/og-card.png` — regenerate with
  `npm run card` (edit `scripts/make-og-card.js`). After changing it, re-scrape via
  Facebook's Sharing Debugger to bust the WhatsApp/social preview cache.
