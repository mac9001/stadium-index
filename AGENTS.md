# AGENTS.md: Stadium Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds**, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 124 iconic world stadiums (including all 30 current MLB ballparks) spanning association football, American football, cricket, baseball, rugby, and multi-sport Olympic bowls. Vite + React + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`). Hub id: `stadiums`. Default `SITE_URL`: `https://stadiumindex.mainindex.fun`.

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`StadiumOrArena`, `FAQPage`, depth-4 `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`: `regions.csv` (7), `sports.csv` (6), `roof_types.csv` (4), `surfaces.csv` (4), `eras.csv` (5), `countries.csv`, `stadiums.csv` (124 ranked venues), and `stadium_crosslinks.csv` (links to Landmark Index, Bridge Index, Castle Index, and School Index). `scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22 `node:sqlite`, generating `db/stadiums.sqlite` and `src/data/stadiums.json`.

## Env & Media
Build-time env: `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_MEDIA_URL`, `VITE_BALLPARK_MEDIA_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_BRIDGE_SITE_URL`, `VITE_CASTLE_SITE_URL`, `VITE_SCHOOL_SITE_URL`.
Target R2 bucket: `stadium-index-media` (proposed CDN: `https://stadium.mainindex.fun`). `src/lib/media.ts` returns `null` when `VITE_MEDIA_URL` is unset so zero broken `<img>` or `<video>` tags render prior to R2 upload. About, Contact, Privacy, and Terms pages are included for AdSense readiness.

## Ballparks in 3D
- Stadium pages show a still picture with a "Show in 3D" button. The click opens the viewer page `/3d/?park=<folder>` in a frame; before the click nothing of the viewer, three.js or the model loads. "Back to the picture" removes the frame.
- `viewer/` holds the viewer page code. `view.js` and `rocks.js` are copies from the model workshop: never edit them here, run `npm run viewer:sync -- "<workshop web folder>"`.
- One file per park: `viewer/parks/<folder>.json` (page id, folder, version, view settings). A park without a file has no 3D section.
- Add or update a park: `npm run add-ballpark -- <page id> "<preview page.html>" "<media folder outside this repo>"`, put our own picture of the model in `public/ballparks/<folder>.webp` (1280 x 720) and `<folder>-640.webp` (640 x 360), run `npm run db`, upload the new media folder.
- Models are never committed. They live at `VITE_BALLPARK_MEDIA_URL` as `3d/<folder>/<version>/model.glb`, `spots.json`, `sections.json` (some parks also `wheels.json`, `rocks.glb`, `water.json`). The version comes from the file contents, so a file at an address never changes and can be cached for a year. Without the variable the pages show the picture and no button.
- Minor league and independent ballparks are in `db/seed/small_ballparks.csv`, apart from the ranked stadiums, so ranks, counts and comparisons stay as they are. Their pages are `/ballparks/<id>/`; every row needs sources.
- Group pages: `/ballparks/white-sox/` and `/ballparks/chicago/`, texts in `src/data/ballparks.ts`. Independent league parks never go into the White Sox list.
- No logos, no sponsor names on the models, and the line "Building outlines © OpenStreetMap contributors. An illustration, not an official model." stays visible.
