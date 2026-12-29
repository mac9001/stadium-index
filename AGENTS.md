# AGENTS.md: Stadium Index

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark backgrounds**, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 124 stadiums (100 iconic flagships plus every current MLB home park) spanning association football, American football, cricket, baseball, rugby, and multi-sport Olympic bowls. Vite + React + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`). Hub id: `stadiums`. Default `SITE_URL`: `https://stadiumindex.mainindex.fun`.

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`StadiumOrArena`, `FAQPage`, depth-4 `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`: `regions.csv` (7), `sports.csv` (6), `roof_types.csv` (4), `surfaces.csv` (4), `eras.csv` (5), `countries.csv`, `stadiums.csv` (124 venues, ranked by capacity; `record_attendance` may be empty when unconfirmed), and `stadium_crosslinks.csv` (links to Landmark Index, Bridge Index, Castle Index, and School Index). `scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22 `node:sqlite`, generating `db/stadiums.sqlite` and `src/data/stadiums.json`.

## Env & Media
Build-time env: `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_MEDIA_URL`, `VITE_LANDMARK_SITE_URL`, `VITE_BRIDGE_SITE_URL`, `VITE_CASTLE_SITE_URL`, `VITE_SCHOOL_SITE_URL`.
Target R2 bucket: `stadium-index-media` (proposed CDN: `https://stadium.mainindex.fun`). `src/lib/media.ts` returns `null` when `VITE_MEDIA_URL` is unset so zero broken `<img>` or `<video>` tags render prior to R2 upload. About, Contact, Privacy, and Terms pages are included for AdSense readiness.
