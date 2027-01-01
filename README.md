# Stadium Index

Open-data global reference atlas profiling **124 iconic world stadiums** across seven regions and six primary sports (including all 30 current Major League Baseball home ballparks)—complete with true-scale SVG capacity benchmarks, an interactive Crowd Fill & Egress Estimator, Natural Earth vector maps, side-by-side comparison, and eight curated Top 10 rankings. Part of the [mainindex.fun](https://mainindex.fun) reference network.

## Features
- **Normalized SQLite + JSON build (`npm run db`)**: Built via Node 22 `node:sqlite` from `db/seed/*.csv` with strict foreign-key and `CHECK` constraints across `regions`, `sports`, `roof_types`, `surfaces`, `eras`, `countries`, `stadiums`, and `stadium_crosslinks`.
- **CapacityVisualizer**: True-scale SVG capacity bar & concentric bowl comparison against iconic global benchmarks (NBA Arena, Fenway Park, Wembley, MCG, Michigan Stadium, Narendra Modi Stadium) plus interactive Attendance % and Gate Flow Rate sliders computing live crowd size, clearance time, and equivalent town population.
- **StadiumMap**: Natural Earth 110m vector projection (`d3-geo` + `topojson-client` + `world-atlas`) with capacity-scaled floodlight markers and regional zoom.
- **StadiumComparer**: Side-by-side matchup of any two stadiums across capacity, record attendance, opening year, roof/surface architecture, and estimated construction cost.
- **Static SSR Prerendering**: Full HTML prerendering for every route, valid JSON-LD `@graph` (`StadiumOrArena`, `FAQPage`, `BreadcrumbList`), canonical links, OG/Twitter tags, `sitemap.xml`, `robots.txt`, and `404.html`.
- Ballparks in 3D: a still picture first, the model loads after a click (`/ballparks/`). See `AGENTS.md` for adding a park.

## Local Development
```bash
npm install
npm run db
npm run dev
```

## Verification
```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## License
MIT © 2026 Maciej (mac9001)
