# OFFGRID, less to carry

Concept site for a fictional outdoor equipment brand. Source for the static build in `../offgrid/`.

```
npm install
npm run dev      # local dev server
npm run build    # type-check, then build into ../offgrid (commit that folder)
npm run images   # re-download and re-encode the photographs (needs network)
```

Cloudflare does not build this folder; the root `npm run build` only handles the portfolio's JSX.
Run `npm run build` here after any change and commit `../offgrid/`.

## Structure

- `src/data/`: products, kits and the three Field Notes articles. `images.json` and
  `credits.json` are written by the image pipeline.
- `src/pages/`: home sections (`home/`), product, journal and article, checkout demo,
  credits, not found.
- `src/components/`: nav, menu, search, bag drawer, footer, product drawings, contour map.
- `src/lib/`: hash router (`#/equipment/ridge-28`, so deep links work on any static host),
  bag store (localStorage), motion preference, Lenis and ScrollTrigger setup, dialog focus trap.
- `src/styles/`: tokens and base, chrome, home, inner pages.

## Imagery

Products are original line drawings in `src/components/Drawing.tsx`. Photographs show places
and moods only, are all CC0 or public domain, and are listed in `IMAGE-CREDITS.md`.
`scripts/sources.json` maps each image key to its source; `scripts/images.mjs` downloads
the originals into `assets-original/` (gitignored) and writes WebP sizes to `public/img/`.

## Motion

Scroll animation follows the system's reduced-motion setting. The footer has a toggle, and
`?motion=full` or `?motion=reduced` in the URL overrides it for that browser.
