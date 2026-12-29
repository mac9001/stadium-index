// Builds db/stadiums.sqlite (foreign keys + CHECK constraints enforced) and src/data/stadiums.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  construction_cost_usd_m REAL NOT NULL CHECK (construction_cost_usd_m > 0),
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

// Venues without a confirmed record crowd (record_attendance is NULL) are left unranked on that metric.
const byRecord = stadiumRows
  .filter((s) => s.record_attendance !== null)
  .sort((a, b) => b.record_attendance - a.record_attendance || a.rank - b.rank);
const recordRank = new Map(byRecord.map((s, i) => [s.id, i + 1]));

const byAge = [...stadiumRows].sort((a, b) => a.opened_year - b.opened_year || a.rank - b.rank);
const ageRank = new Map(byAge.map((s, i) => [s.id, i + 1]));

const byCost = [...stadiumRows].sort((a, b) => b.construction_cost_usd_m - a.construction_cost_usd_m || a.rank - b.rank);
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
    renovated_year: s.renovated_year === null ? null : Number(s.renovated_year),
    country_name: country?.name ?? s.country_id,
    country_iso2: country?.iso2 ?? s.country_id.toUpperCase(),
    region_name: region?.name ?? s.region_id,
    capacity_tier: getCapacityTier(s.capacity),
    capacity_rank: capacityRank.get(s.id),
    record_rank: recordRank.get(s.id) ?? null,
    age_rank: ageRank.get(s.id),
    cost_rank: costRank.get(s.id),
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

// The atlas is the 100 original flagships plus the 24 MLB home parks that were missing (30 current MLB parks in total).
const EXPECTED_STADIUMS = 124;
if (stadiums.length !== EXPECTED_STADIUMS) {
  throw new Error(`Expected exactly ${EXPECTED_STADIUMS} stadiums, found ${stadiums.length}`);
}
const ranks = stadiums.map((s) => s.rank).sort((a, b) => a - b);
if (!ranks.every((r, i) => r === i + 1)) {
  throw new Error('stadiums.csv rank must run 1..N without gaps (capacity order, ties keep seed order)');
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
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/stadiums.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/stadiums.sqlite and src/data/stadiums.json: ${stadiums.length} stadiums across ${countries.length} countries and ${regions.length} regions, ${crossRows.length} crosslinks.`
);
