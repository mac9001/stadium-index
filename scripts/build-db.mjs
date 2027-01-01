// Builds db/stadiums.sqlite (foreign keys + CHECK constraints enforced) and src/data/stadiums.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

function getCapacityTier(capacity) {
  if (capacity >= 100000) return 'Colossus';
  if (capacity >= 75000) return 'Super-Bowl';
  if (capacity >= 55000) return 'Major';
  return 'Intimate Icon';
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/stadiums.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE sports (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE roof_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE surfaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  region_id TEXT NOT NULL REFERENCES regions(id)
);
CREATE TABLE stadiums (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country_id TEXT NOT NULL REFERENCES countries(id),
  region_id TEXT NOT NULL REFERENCES regions(id),
  primary_sport_id TEXT NOT NULL REFERENCES sports(id),
  roof_type_id TEXT NOT NULL REFERENCES roof_types(id),
  surface_id TEXT NOT NULL REFERENCES surfaces(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  capacity INTEGER NOT NULL CHECK (capacity >= 10000 AND capacity <= 200000),
  record_attendance INTEGER CHECK (record_attendance IS NULL OR record_attendance >= capacity),
  opened_year INTEGER NOT NULL CHECK (opened_year BETWEEN 1800 AND 2026),
  renovated_year INTEGER CHECK (renovated_year IS NULL OR renovated_year >= opened_year),
  construction_cost_usd_m REAL CHECK (construction_cost_usd_m IS NULL OR construction_cost_usd_m > 0),
  home_tenants TEXT NOT NULL,
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  architecture_note TEXT NOT NULL,
  history_note TEXT NOT NULL
);
CREATE TABLE stadium_crosslinks (
  stadium_id TEXT NOT NULL REFERENCES stadiums(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('landmark', 'bridge', 'castle', 'school')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (stadium_id, target_site, target_slug)
);
-- Minor league and independent ballparks. They stay out of the ranked stadiums table on purpose.
CREATE TABLE small_ballparks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  team TEXT NOT NULL,
  league TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('Triple-A', 'Double-A', 'High-A', 'Single-A', 'Rookie', 'Independent')),
  opened_year INTEGER NOT NULL CHECK (opened_year BETWEEN 1880 AND 2030),
  capacity INTEGER NOT NULL CHECK (capacity BETWEEN 500 AND 20000),
  capacity_note TEXT,
  left_ft INTEGER NOT NULL CHECK (left_ft BETWEEN 250 AND 400),
  center_ft INTEGER NOT NULL CHECK (center_ft BETWEEN 350 AND 450),
  right_ft INTEGER NOT NULL CHECK (right_ft BETWEEN 250 AND 400),
  cost_usd_m REAL CHECK (cost_usd_m IS NULL OR cost_usd_m > 0),
  lat REAL NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon REAL NOT NULL CHECK (lon BETWEEN -180 AND 180),
  summary TEXT NOT NULL,
  history_note TEXT NOT NULL,
  sources TEXT NOT NULL CHECK (sources LIKE 'https://%')
);
`);

const tables = [
  'regions',
  'sports',
  'roof_types',
  'surfaces',
  'eras',
  'countries',
  'stadiums',
  'stadium_crosslinks',
  'small_ballparks',
];

db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const regions = all('SELECT * FROM regions ORDER BY sort_order');
const sports = all('SELECT * FROM sports ORDER BY sort_order');
const roofTypes = all('SELECT * FROM roof_types ORDER BY sort_order');
const surfaces = all('SELECT * FROM surfaces ORDER BY sort_order');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const stadiumRows = all('SELECT * FROM stadiums ORDER BY rank');
const crossRows = all('SELECT * FROM stadium_crosslinks ORDER BY stadium_id, target_site, target_name');

const countryById = new Map(countries.map((c) => [c.id, c]));
const regionById = new Map(regions.map((r) => [r.id, r]));

// Verify region_id matches country's region_id
for (const s of stadiumRows) {
  const c = countryById.get(s.country_id);
  if (!c || c.region_id !== s.region_id) {
    throw new Error(`Region mismatch for stadium ${s.id}: country ${s.country_id} has region ${c?.region_id}, row has ${s.region_id}`);
  }
}

const byCapacity = [...stadiumRows].sort((a, b) => b.capacity - a.capacity || a.rank - b.rank);
const capacityRank = new Map(byCapacity.map((s, i) => [s.id, i + 1]));

const byRecord = stadiumRows
  .filter((s) => s.record_attendance !== null)
  .sort((a, b) => b.record_attendance - a.record_attendance || a.rank - b.rank);
const recordRank = new Map(byRecord.map((s, i) => [s.id, i + 1]));

const byAge = [...stadiumRows].sort((a, b) => a.opened_year - b.opened_year || a.rank - b.rank);
const ageRank = new Map(byAge.map((s, i) => [s.id, i + 1]));

const byCost = stadiumRows
  .filter((s) => s.construction_cost_usd_m !== null)
  .sort((a, b) => b.construction_cost_usd_m - a.construction_cost_usd_m || a.rank - b.rank);
const costRank = new Map(byCost.map((s, i) => [s.id, i + 1]));

const stadiums = stadiumRows.map((s) => {
  const country = countryById.get(s.country_id);
  const region = regionById.get(s.region_id);
  const crosslinks = crossRows
    .filter((x) => x.stadium_id === s.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));

  return {
    ...s,
    record_attendance: s.record_attendance === null ? null : Number(s.record_attendance),
    renovated_year: s.renovated_year === null ? null : Number(s.renovated_year),
    construction_cost_usd_m: s.construction_cost_usd_m === null ? null : Number(s.construction_cost_usd_m),
    country_name: country?.name ?? s.country_id,
    country_iso2: country?.iso2 ?? s.country_id.toUpperCase(),
    region_name: region?.name ?? s.region_id,
    capacity_tier: getCapacityTier(s.capacity),
    capacity_rank: capacityRank.get(s.id),
    record_rank: recordRank.get(s.id) ?? null,
    age_rank: ageRank.get(s.id),
    cost_rank: costRank.get(s.id) ?? null,
    crosslinks,
  };
});

// Enforce zero unused lookup rows across every lookup table
const checkUsed = (list, field, label) => {
  const used = new Set(stadiums.map((s) => s[field]));
  const unused = list.filter((x) => !used.has(x.id)).map((x) => x.id);
  if (unused.length > 0) {
    throw new Error(`Unused rows in ${label}.csv: ${unused.join(', ')}`);
  }
};

checkUsed(regions, 'region_id', 'regions');
checkUsed(sports, 'primary_sport_id', 'sports');
checkUsed(roofTypes, 'roof_type_id', 'roof_types');
checkUsed(surfaces, 'surface_id', 'surfaces');
checkUsed(eras, 'era_id', 'eras');
checkUsed(countries, 'country_id', 'countries');

if (stadiums.length < 100) {
  throw new Error(`Expected at least 100 stadiums, found ${stadiums.length}`);
}

const smallBallparks = all('SELECT * FROM small_ballparks ORDER BY capacity DESC, id').map((b) => ({
  ...b,
  sources: b.sources.split('|'),
}));

// Ballparks in 3D: one file per park in viewer/parks. Only the short facts go into the pages; the view settings load with the viewer.
const pageIds = new Set([...stadiums.map((s) => s.id), ...smallBallparks.map((b) => b.id)]);
if (pageIds.size !== stadiums.length + smallBallparks.length) {
  throw new Error('A small ballpark has the same id as a ranked stadium.');
}
const ballparks3d = readdirSync(`${root}viewer/parks`)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => {
    const { page, folder, version, megabytes, sections } = JSON.parse(readFileSync(`${root}viewer/parks/${f}`, 'utf8'));
    if (!pageIds.has(page)) throw new Error(`viewer/parks/${f}: no page with id ${page}`);
    if (`${folder}.json` !== f) throw new Error(`viewer/parks/${f}: folder is ${folder}`);
    for (const size of ['', '-640']) {
      if (!existsSync(`${root}public/ballparks/${folder}${size}.webp`)) {
        throw new Error(`Missing picture public/ballparks/${folder}${size}.webp`);
      }
    }
    return { page, folder, version, megabytes, sections };
  });
if (new Set(ballparks3d.map((b) => b.page)).size !== ballparks3d.length) {
  throw new Error('Two 3D ballparks point to the same page.');
}

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    stadiums: stadiums.length,
    regions: regions.length,
    sports: sports.length,
    roofTypes: roofTypes.length,
    surfaces: surfaces.length,
    eras: eras.length,
    countries: countries.length,
    totalSeats: stadiums.reduce((acc, s) => acc + s.capacity, 0),
    crosslinks: crossRows.length,
  },
  regions,
  sports,
  roofTypes,
  surfaces,
  eras,
  countries,
  stadiums,
  smallBallparks,
  ballparks3d,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/stadiums.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/stadiums.sqlite and src/data/stadiums.json: ${stadiums.length} stadiums across ${countries.length} countries and ${regions.length} regions, ${crossRows.length} crosslinks, ${smallBallparks.length} small ballparks, ${ballparks3d.length} ballparks in 3D.`
);
