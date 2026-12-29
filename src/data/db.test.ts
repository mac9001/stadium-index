import { describe, expect, it } from 'vitest';
import {
  countriesMap,
  dataset,
  erasMap,
  formatCapacity,
  formatCoords,
  formatCost,
  formatYearSpan,
  getCapacityTier,
  LIST_DEFS,
  regionsMap,
  roofTypesMap,
  sportsMap,
  stadiumsMap,
  surfacesMap,
} from './db';
import { getStadiumMedia, isMediaEnabled } from '../lib/media';

const REQUIRED_FLAGSHIPS = [
  'narendra-modi-stadium',
  'rungrado-1st-of-may-stadium',
  'michigan-stadium',
  'beaver-stadium',
  'ohio-stadium',
  'kyle-field',
  'neyland-stadium',
  'tiger-stadium',
  'bryant-denny-stadium',
  'darrell-k-royal-texas-memorial-stadium',
  'melbourne-cricket-ground',
  'camp-nou',
  'santiago-bernabeu',
  'wembley-stadium',
  'estadio-azteca',
  'fnb-stadium',
  'rose-bowl',
  'cotton-bowl',
  'att-stadium',
  'sofi-stadium',
  'metlife-stadium',
  'lambeau-field',
  'mercedes-benz-stadium',
  'allegiant-stadium',
  'lusail-stadium',
  'maracana',
  'estadio-monumental-buenos-aires',
  'la-bombonera',
  'san-siro',
  'stadio-olimpico',
  'allianz-arena',
  'signal-iduna-park',
  'olympiastadion-berlin',
  'stade-de-france',
  'parc-des-princes',
  'stade-velodrome',
  'anfield',
  'old-trafford',
  'emirates-stadium',
  'tottenham-hotspur-stadium',
  'celtic-park',
  'croke-park',
  'twickenham-stadium',
  'principality-stadium',
  'johan-cruijff-arena',
  'estadio-da-luz',
  'estadio-do-dragao',
  'ataturk-olympic-stadium',
  'bukit-jalil-national-stadium',
  'gelora-bung-karno',
  'eden-gardens',
  'lords-cricket-ground',
  'sydney-cricket-ground',
  'accor-stadium',
  'optus-stadium',
  'eden-park',
  'tokyo-dome',
  'japan-national-stadium',
  'hanshin-koshien-stadium',
  'beijing-national-stadium',
  'seoul-world-cup-stadium',
  'cairo-international-stadium',
  'king-fahd-sports-city',
  'salt-lake-stadium',
  'dodger-stadium',
  'yankee-stadium',
  'fenway-park',
  'wrigley-field',
  'oracle-park',
  'rogers-centre',
  'bc-place',
  'commonwealth-stadium',
  'estadio-centenario',
  'estadio-nacional-de-chile',
  'metropolitano-stadium',
  'puskas-arena',
  'pge-narodowy',
  'luzhniki-stadium',
  'azadi-stadium',
  'borg-el-arab-stadium',
  'ellis-park-stadium',
  'cape-town-stadium',
  'estadio-bbva',
  'hard-rock-stadium',
  'soldier-field',
  'arrowhead-stadium',
  'lumen-field',
  'us-bank-stadium',
  'caesars-superdome',
  'nissan-stadium-yokohama',
  'suncorp-stadium',
  'aviva-stadium',
  'murrayfield-stadium',
  'ibrox-stadium',
  'st-james-park',
  'mestalla',
  'san-mames',
  'arena-corinthians',
  'estadio-nacional-de-lima',
  'estadio-monumental-u',
];

const CURRENT_MLB_BALLPARKS = [
  'dodger-stadium',
  'chase-field',
  't-mobile-park',
  'coors-field',
  'yankee-stadium',
  'angel-stadium',
  'busch-stadium',
  'citizens-bank-park',
  'oriole-park-at-camden-yards',
  'great-american-ball-park',
  'citi-field',
  'oracle-park',
  'american-family-field',
  'wrigley-field',
  'rogers-centre',
  'nationals-park',
  'daikin-park',
  'truist-park',
  'comerica-park',
  'rate-field',
  'globe-life-field',
  'petco-park',
  'pnc-park',
  'target-field',
  'kauffman-stadium',
  'fenway-park',
  'loandepot-park',
  'progressive-field',
  'tropicana-field',
  'sutter-health-park',
];

describe('Stadium Index normalized dataset', () => {
  it('contains all 124 unique stadiums ranked contiguously 1..N by capacity', () => {
    expect(dataset.stadiums).toHaveLength(124);
    expect(dataset.counts.stadiums).toBe(dataset.stadiums.length);
    const ids = new Set(dataset.stadiums.map((s) => s.id));
    expect(ids.size).toBe(dataset.stadiums.length);
    const ranks = dataset.stadiums.map((s) => s.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: dataset.stadiums.length }, (_, i) => i + 1));
  });

  it('includes all 100 original flagship world stadiums and all 30 current MLB home ballparks', () => {
    expect(REQUIRED_FLAGSHIPS).toHaveLength(100);
    for (const id of REQUIRED_FLAGSHIPS) {
      expect(stadiumsMap.has(id), `Missing required stadium: ${id}`).toBe(true);
    }
    expect(CURRENT_MLB_BALLPARKS).toHaveLength(30);
    for (const id of CURRENT_MLB_BALLPARKS) {
      const park = stadiumsMap.get(id);
      expect(park, `Missing current MLB ballpark: ${id}`).toBeDefined();
      expect(park?.primary_sport_id).toBe('baseball');
    }
  });

  it('covers 7 regions, 6 sports, 4 roof types, 4 surfaces, 5 eras, and 34 countries with zero unused lookups', () => {
    expect(dataset.regions).toHaveLength(7);
    expect(dataset.sports).toHaveLength(6);
    expect(dataset.roofTypes).toHaveLength(4);
    expect(dataset.surfaces).toHaveLength(4);
    expect(dataset.eras).toHaveLength(5);
    expect(dataset.countries).toHaveLength(34);

    expect(new Set(dataset.stadiums.map((s) => s.region_id)).size).toBe(dataset.regions.length);
    expect(new Set(dataset.stadiums.map((s) => s.primary_sport_id)).size).toBe(dataset.sports.length);
    expect(new Set(dataset.stadiums.map((s) => s.roof_type_id)).size).toBe(dataset.roofTypes.length);
    expect(new Set(dataset.stadiums.map((s) => s.surface_id)).size).toBe(dataset.surfaces.length);
    expect(new Set(dataset.stadiums.map((s) => s.era_id)).size).toBe(dataset.eras.length);
    expect(new Set(dataset.stadiums.map((s) => s.country_id)).size).toBe(dataset.countries.length);
  });

  it('enforces valid foreign keys, numeric bounds, era alignment, and rankings', () => {
    for (const s of dataset.stadiums) {
      expect(countriesMap.has(s.country_id), `${s.id} invalid country_id`).toBe(true);
      expect(regionsMap.has(s.region_id), `${s.id} invalid region_id`).toBe(true);
      expect(sportsMap.has(s.primary_sport_id), `${s.id} invalid primary_sport_id`).toBe(true);
      expect(roofTypesMap.has(s.roof_type_id), `${s.id} invalid roof_type_id`).toBe(true);
      expect(surfacesMap.has(s.surface_id), `${s.id} invalid surface_id`).toBe(true);
      expect(erasMap.has(s.era_id), `${s.id} invalid era_id`).toBe(true);

      expect(s.capacity).toBeGreaterThanOrEqual(10000);
      if (s.record_attendance !== null) {
        expect(s.record_attendance).toBeGreaterThanOrEqual(s.capacity);
        expect(s.record_rank).not.toBeNull();
      } else {
        expect(s.record_rank).toBeNull();
      }
      expect(s.opened_year).toBeGreaterThanOrEqual(1800);
      expect(s.opened_year).toBeLessThanOrEqual(2026);
      if (s.renovated_year !== null) {
        expect(s.renovated_year).toBeGreaterThanOrEqual(s.opened_year);
      }
      if (s.construction_cost_usd_m !== null) {
        expect(s.construction_cost_usd_m).toBeGreaterThan(0);
        expect(s.cost_rank).not.toBeNull();
      } else {
        expect(s.cost_rank).toBeNull();
      }
      expect(s.lat).toBeGreaterThanOrEqual(-90);
      expect(s.lat).toBeLessThanOrEqual(90);
      expect(s.lon).toBeGreaterThanOrEqual(-180);
      expect(s.lon).toBeLessThanOrEqual(180);

      const expectedEra =
        s.opened_year < 1950
          ? 'historic-pre-1950'
          : s.opened_year <= 1979
            ? 'mid-century'
            : s.opened_year <= 1999
              ? 'late-20th-century'
              : s.opened_year <= 2009
                ? '2000s'
                : 'modern';
      expect(s.era_id, `${s.id} era mismatch for opened_year ${s.opened_year}`).toBe(expectedEra);

      expect(s.capacity_tier).toBe(getCapacityTier(s.capacity));
      expect(s.capacity_rank).toBeGreaterThanOrEqual(1);
      expect(s.capacity_rank).toBeLessThanOrEqual(dataset.counts.stadiums);
      expect(s.wikipedia_slug.length).toBeGreaterThan(0);
    }
  });

  it('produces 8 Top 10 lists with 10 unique entries each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.stadiums);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      const unique = new Set(items.map((x) => x.id));
      expect(unique.size, `List ${def.id} uniqueness`).toBe(10);
    }
  });

  it('validates crosslink targets and media helper default disabled state', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThan(40);
    for (const s of dataset.stadiums) {
      for (const link of s.crosslinks) {
        expect(['landmark', 'bridge', 'castle', 'school']).toContain(link.target_site);
        expect(link.target_slug.length).toBeGreaterThan(0);
        expect(link.target_name.length).toBeGreaterThan(0);
      }
    }
    expect(isMediaEnabled()).toBe(false);
    expect(getStadiumMedia('wembley-stadium')).toBeNull();
  });

  it('formats measurements, years, and coordinates cleanly', () => {
    expect(formatCapacity(90000)).toBe('90,000 seats');
    expect(formatCost(1500)).toBe('$1.50B');
    expect(formatCost(420)).toBe('$420M');
    expect(formatCost(46.5)).toBe('$46.5M');
    expect(formatCost(null)).toBe('—');
    expect(formatYearSpan(1957, 2026)).toBe('1957 (renovated 2026)');
    expect(formatYearSpan(2020, null)).toBe('2020');
    expect(formatCoords(51.556, -0.2795)).toBe('51.556° N, 0.280° W');
    expect(formatCoords(-37.82, 144.9834)).toBe('37.820° S, 144.983° E');
  });
});
