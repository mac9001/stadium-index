import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://stadiumindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'stadiums.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtNum(n) {
  return Number(n).toLocaleString('en-US');
}

function fmtCost(m) {
  if (m === null || m === undefined) return '—';
  return m >= 1000 ? `$${(m / 1000).toFixed(2)}B` : `$${Number(m).toLocaleString('en-US', { maximumFractionDigits: 1 })}M`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const regionsMap = new Map(data.regions.map((r) => [r.id, r]));
const sportsMap = new Map(data.sports.map((s) => [s.id, s]));
const roofTypesMap = new Map(data.roofTypes.map((r) => [r.id, r]));
const surfacesMap = new Map(data.surfaces.map((s) => [s.id, s]));
const erasMap = new Map(data.eras.map((e) => [e.id, e]));

const LIST_ROUTES = [
  ['largest-capacity', 'Largest Stadiums by Capacity — Top 10 Seating Giants'],
  ['football-cathedrals', 'Iconic Association Football Cathedrals — Top 10'],
  ['american-football-bowls', '100,000+ & Giant American Football Bowls — Top 10'],
  ['cricket-oval-giants', 'Cricket & Oval Giants — Top 10 Grand Grounds'],
  ['retractable-and-domes', 'Retractable Roof & Dome Venues — Top 10'],
  ['oldest-historic', 'Oldest Surviving Historic Stadiums — Top 10'],
  ['record-attendance', 'Record-Breaking Attendance Venues — Top 10'],
  ['olympic-world-cup', 'Olympic & World Cup Finals Stadiums — Top 10'],
];

const routes = [
  {
    path: '/',
    title: 'Stadium Index — World Stadiums Atlas, Capacity Benchmarks & Egress Estimator',
    description: `Explore ${data.counts.stadiums} iconic world stadiums across ${data.counts.countries} countries with true-scale capacity benchmarks, interactive crowd egress simulation, and Natural Earth maps.`,
  },
  {
    path: '/stadiums/',
    title: 'All World Stadiums — Stadium Index Directory',
    description: `Filter and sort all ${data.counts.stadiums} global stadiums by region, sport, roof type, playing surface, era, seating capacity, record attendance, and construction cost.`,
  },
  {
    path: '/compare/',
    title: 'Compare World Stadiums — Stadium Comparer',
    description: 'Side-by-side comparison of any two iconic stadiums across permanent capacity, all-time record attendance, opening year, roof and surface architecture, and cost.',
  },
  {
    path: '/lists/',
    title: 'Top 10 World Stadium Lists — Stadium Index',
    description: 'Eight curated Top 10 stadium rankings covering largest capacities, association football cathedrals, 100k+ American bowls, cricket ovals, retractable domes, and World Cup finals venues.',
  },
  {
    path: '/about/',
    title: 'About Stadium Index — Methodology & Data Architecture',
    description: `How Stadium Index compiles its normalized ${data.counts.stadiums}-stadium SQLite database, true-scale Capacity Visualizer, and Crowd Egress Estimator.`,
  },
  {
    path: '/contact/',
    title: 'Contact Stadium Index',
    description: 'Submit capacity revisions, renovation updates, or stadium nominations to Stadium Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Stadium Index',
    description: 'Privacy Policy for Stadium Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Stadium Index',
    description: 'Terms of Use for Stadium Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Stadium Index`,
    description: `Explore the ${title} ranking computed directly from Stadium Index’s normalized database of ${data.counts.stadiums} global venues.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Stadiums — Stadium Index`,
    description: r.description,
  });
}

for (const sp of data.sports) {
  routes.push({
    path: `/sports/${sp.id}/`,
    title: `${sp.name} Stadiums — Stadium Index`,
    description: sp.description,
  });
}

for (const rf of data.roofTypes) {
  routes.push({
    path: `/roof-types/${rf.id}/`,
    title: `${rf.name} Stadiums — Stadium Index`,
    description: rf.description,
  });
}

for (const sf of data.surfaces) {
  routes.push({
    path: `/surfaces/${sf.id}/`,
    title: `${sf.name} Stadiums — Stadium Index`,
    description: sf.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Stadiums — Stadium Index`,
    description: e.description,
  });
}

for (const co of data.countries) {
  routes.push({
    path: `/countries/${co.id}/`,
    title: `${co.name} Stadiums — Stadium Index`,
    description: `Profiled iconic stadiums in ${co.name} with coordinates, seating capacity, attendance records, roof and turf architecture, and history.`,
  });
}

const in3d = data.ballparks3d.length;
routes.push(
  {
    path: '/ballparks/',
    title: 'Ballparks in 3D — Walk Around MLB Stadiums | Stadium Index',
    description: `${in3d} baseball parks as 3D models to turn and explore: seating charts, the view from a section, night games and the crowd.`,
  },
  {
    path: '/ballparks/white-sox/',
    title: 'White Sox Ballparks — From Rookie Ball to Chicago | Stadium Index',
    description: 'Every ballpark in the Chicago White Sox organization by level: Rate Field, Charlotte, Birmingham, Winston-Salem, Kannapolis, Camelback Ranch and the Dominican academy.',
  },
  {
    path: '/ballparks/chicago/',
    title: 'Ballparks Around Chicago — Major and Independent League | Stadium Index',
    description: 'Wrigley Field, Rate Field and six independent league ballparks in Rosemont, Schaumburg, Geneva, Joliet, Crestwood and Gary: capacity, field size and history, with 3D views.',
  }
);

for (const b of data.smallBallparks) {
  const url = `${SITE_URL}/ballparks/${b.id}/`;
  routes.push({
    path: `/ballparks/${b.id}/`,
    title: `${b.name} (${b.city}) — Field Size, Capacity & History | Stadium Index`,
    description: `${b.name} in ${b.city}, ${b.state}, home of the ${b.team}: ${fmtNum(b.capacity)} capacity, opened ${b.opened_year}. ${b.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'StadiumOrArena',
            name: b.name,
            description: b.summary,
            url,
            maximumAttendeeCapacity: b.capacity,
            address: { '@type': 'PostalAddress', addressLocality: b.city, addressRegion: b.state, addressCountry: 'US' },
            geo: { '@type': 'GeoCoordinates', latitude: b.lat, longitude: b.lon },
            sameAs: b.sources.filter((s) => s.startsWith('https://en.wikipedia.org/')).slice(0, 1),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Stadium Index', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Ballparks in 3D', item: `${SITE_URL}/ballparks/` },
              { '@type': 'ListItem', position: 3, name: b.name, item: url },
            ],
          },
        ],
      },
    },
  });
}

for (const s of data.stadiums) {
  const region = regionsMap.get(s.region_id);
  const sport = sportsMap.get(s.primary_sport_id);
  const roof = roofTypesMap.get(s.roof_type_id);
  const surface = surfacesMap.get(s.surface_id);
  const era = erasMap.get(s.era_id);

  const faqEntities = [
    {
      '@type': 'Question',
      name: `What is the seating capacity and all-time attendance record of ${s.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${s.name} holds a permanent seating capacity of ${fmtNum(s.capacity)} seats (${s.capacity_tier} tier), ranking #${s.capacity_rank} among the ${data.counts.stadiums} venues in Stadium Index.${s.record_attendance !== null ? ` Its highest verified attendance record stands at ${fmtNum(s.record_attendance)} spectators (#${s.record_rank} globally).` : ' An audited all-event single-crowd attendance record is not separately published across primary venue references.'}`,
      },
    },
    {
      '@type': 'Question',
      name: `Where is ${s.name} located and who plays there?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${s.name} is situated in ${s.city}, ${s.country_name} (${region?.name ?? s.region_name}) at coordinates ${s.lat.toFixed(3)}°, ${s.lon.toFixed(3)}°. Its primary sport is ${sport?.name ?? s.primary_sport_id}, and its home tenants include ${s.home_tenants}.`,
      },
    },
    {
      '@type': 'Question',
      name: `When did ${s.name} open and how much did it cost?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${s.name} opened in ${s.opened_year}${s.renovated_year ? ` and underwent a major redevelopment completed in ${s.renovated_year}` : ''}, placing it in the ${era?.name ?? s.era_id} architectural era (#${s.age_rank} oldest in this atlas).${s.construction_cost_usd_m !== null ? ` Its benchmark construction or major redevelopment investment totals roughly ${fmtCost(s.construction_cost_usd_m)} (#${s.cost_rank} overall).` : ' Public references report differing project cost figures depending on municipal infrastructure and financing scope.'}`,
      },
    },
    {
      '@type': 'Question',
      name: `What roof structure and playing surface does ${s.name} use?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `The stadium features a ${roof?.name ?? s.roof_type_id} enclosure over a ${surface?.name ?? s.surface_id} playing surface. ${s.architecture_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `What historic sporting events have taken place at ${s.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: s.history_note,
      },
    },
    {
      '@type': 'Question',
      name: `How quickly can a full crowd exit ${s.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `At 100% capacity (${fmtNum(s.capacity)} spectators), a modern egress flow rate of 5,000 fans per minute clears the seating bowl in approximately ${Math.ceil(s.capacity / 5000)} minutes.`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Stadium Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: region?.name ?? s.region_name, item: `${SITE_URL}/regions/${s.region_id}/` },
    { '@type': 'ListItem', position: 3, name: s.country_name, item: `${SITE_URL}/countries/${s.country_id}/` },
    { '@type': 'ListItem', position: 4, name: s.name, item: `${SITE_URL}/stadiums/${s.id}/` },
  ];

  routes.push({
    path: `/stadiums/${s.id}/`,
    title: `${s.name} — Capacity, Map, Egress & Specs | Stadium Index`,
    description: `${s.name} (${s.city}, ${s.country_name}): ${fmtNum(s.capacity)} seats, ${sport?.name ?? s.primary_sport_id}, opened ${s.opened_year}. ${s.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'StadiumOrArena',
            name: s.name,
            description: s.summary,
            url: `${SITE_URL}/stadiums/${s.id}/`,
            maximumAttendeeCapacity: s.capacity,
            address: {
              '@type': 'PostalAddress',
              addressLocality: s.city,
              addressCountry: s.country_iso2,
            },
            geo: {
              '@type': 'GeoCoordinates',
              latitude: s.lat,
              longitude: s.lon,
            },
            sameAs: s.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${s.wikipedia_slug}`] : undefined,
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
