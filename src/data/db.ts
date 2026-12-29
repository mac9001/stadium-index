import rawData from './stadiums.json';
import type {
  CapacityTier,
  Country,
  CrosslinkSite,
  Era,
  ListDef,
  Region,
  RoofType,
  Sport,
  Stadium,
  StadiumsDataset,
  Surface,
} from '../types';

export const dataset = rawData as StadiumsDataset;

export const regionsMap = new Map<string, Region>(dataset.regions.map((r) => [r.id, r]));
export const sportsMap = new Map<string, Sport>(dataset.sports.map((s) => [s.id, s]));
export const roofTypesMap = new Map<string, RoofType>(dataset.roofTypes.map((r) => [r.id, r]));
export const surfacesMap = new Map<string, Surface>(dataset.surfaces.map((s) => [s.id, s]));
export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const stadiumsMap = new Map<string, Stadium>(dataset.stadiums.map((s) => [s.id, s]));

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export const BRIDGE_SITE_URL = (
  import.meta.env.VITE_BRIDGE_SITE_URL ?? 'https://bridgeindex.mainindex.fun'
).replace(/\/$/, '');

export const CASTLE_SITE_URL = (
  import.meta.env.VITE_CASTLE_SITE_URL ?? 'https://castleindex.mainindex.fun'
).replace(/\/$/, '');

export const SCHOOL_SITE_URL = (
  import.meta.env.VITE_SCHOOL_SITE_URL ?? 'https://schoolindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): string {
  if (site === 'landmark') return `${LANDMARK_SITE_URL}/landmarks/${slug}/`;
  if (site === 'bridge') return `${BRIDGE_SITE_URL}/bridges/${slug}/`;
  if (site === 'castle') return `${CASTLE_SITE_URL}/castles/${slug}/`;
  return `${SCHOOL_SITE_URL}/universities/${slug}/`;
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'landmark') return 'Landmark Index';
  if (site === 'bridge') return 'Bridge Index';
  if (site === 'castle') return 'Castle Index';
  return 'School Index';
}

export function getCapacityTier(capacity: number): CapacityTier {
  if (capacity >= 100000) return 'Colossus';
  if (capacity >= 75000) return 'Super-Bowl';
  if (capacity >= 55000) return 'Major';
  return 'Intimate Icon';
}

export function getCapacityTierSlug(tier: CapacityTier): string {
  return tier.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function getCapacityTierSummary(tier: CapacityTier): string {
  if (tier === 'Colossus') {
    return 'Ultra-capacity 100,000+ spectator megabowl engineered to accommodate entire regional cities on championship game days.';
  }
  if (tier === 'Super-Bowl') {
    return '75,000–99,999 seat flagship stadium capable of staging FIFA World Cup finals, Super Bowls, and Olympic opening ceremonies.';
  }
  if (tier === 'Major') {
    return '55,000–74,999 seat national or premier club cathedral balancing high matchday throughput with intense steep-bowl acoustics.';
  }
  return 'Historic jewel-box ballpark, cricket temple, or ultra-steep urban cauldron prized for architectural intimacy and unmatched atmosphere.';
}

export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}

export function formatOptionalNumber(n: number | null): string {
  return n === null ? '—' : n.toLocaleString('en-US');
}

export function formatCapacity(n: number): string {
  return `${n.toLocaleString('en-US')} seats`;
}

export function formatCost(millionsUsd: number | null): string {
  if (millionsUsd === null) return '—';
  if (millionsUsd >= 1000) {
    return `$${(millionsUsd / 1000).toFixed(2)}B`;
  }
  return `$${millionsUsd.toLocaleString('en-US', { maximumFractionDigits: 1 })}M`;
}

export function formatYearSpan(opened: number, renovated: number | null): string {
  return renovated ? `${opened} (renovated ${renovated})` : `${opened}`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function getEquivalentTownLabel(people: number): string {
  if (people >= 120000) return 'comparable to Cambridge, UK or Ann Arbor, Michigan';
  if (people >= 95000) return 'comparable to Boulder, Colorado or Bath, England';
  if (people >= 75000) return 'comparable to Galway, Ireland or Santa Fe, New Mexico';
  if (people >= 55000) return 'comparable to Inverness, Scotland or Palo Alto, California';
  if (people >= 35000) return 'comparable to Annapolis, Maryland or Stratford-upon-Avon';
  return 'comparable to Key West, Florida or Monaco-Ville';
}

export function getStadiumStandings(stadium: Stadium) {
  const byRegion = dataset.stadiums
    .filter((s) => s.region_id === stadium.region_id)
    .sort((a, b) => b.capacity - a.capacity || a.rank - b.rank);
  const bySport = dataset.stadiums
    .filter((s) => s.primary_sport_id === stadium.primary_sport_id)
    .sort((a, b) => b.capacity - a.capacity || a.rank - b.rank);
  const byCountry = dataset.stadiums
    .filter((s) => s.country_id === stadium.country_id)
    .sort((a, b) => b.capacity - a.capacity || a.rank - b.rank);

  return {
    capacityRank: stadium.capacity_rank,
    recordRank: stadium.record_rank,
    ageRank: stadium.age_rank,
    costRank: stadium.cost_rank,
    regionRank: byRegion.findIndex((s) => s.id === stadium.id) + 1,
    regionTotal: byRegion.length,
    sportRank: bySport.findIndex((s) => s.id === stadium.id) + 1,
    sportTotal: bySport.length,
    countryCount: byCountry.length,
  };
}

export function getGlobalAverages() {
  const total = dataset.stadiums.length;
  const withRecord = dataset.stadiums.filter((s) => s.record_attendance !== null);
  const withCost = dataset.stadiums.filter((s) => s.construction_cost_usd_m !== null);
  return {
    capacity: Math.round(dataset.stadiums.reduce((acc, s) => acc + s.capacity, 0) / total),
    recordAttendance: Math.round(
      withRecord.reduce((acc, s) => acc + (s.record_attendance ?? 0), 0) / Math.max(1, withRecord.length)
    ),
    costUsdM: Math.round(
      withCost.reduce((acc, s) => acc + (s.construction_cost_usd_m ?? 0), 0) / Math.max(1, withCost.length)
    ),
    openedYear: Math.round(dataset.stadiums.reduce((acc, s) => acc + s.opened_year, 0) / total),
    colossusCount: dataset.stadiums.filter((s) => s.capacity >= 100000).length,
    enclosedCount: dataset.stadiums.filter(
      (s) => s.roof_type_id === 'retractable-roof' || s.roof_type_id === 'fixed-dome'
    ).length,
  };
}

export const CRICKET_OVAL_IDS = new Set([
  'narendra-modi-stadium',
  'melbourne-cricket-ground',
  'salt-lake-stadium',
  'accor-stadium',
  'gelora-bung-karno',
  'eden-gardens',
  'optus-stadium',
  'eden-park',
  'sydney-cricket-ground',
  'lords-cricket-ground',
]);

export const OLYMPIC_WORLD_CUP_IDS = new Set([
  'maracana',
  'estadio-azteca',
  'wembley-stadium',
  'lusail-stadium',
  'stade-de-france',
  'luzhniki-stadium',
  'fnb-stadium',
  'estadio-monumental-buenos-aires',
  'rose-bowl',
  'olympiastadion-berlin',
  'beijing-national-stadium',
  'accor-stadium',
  'japan-national-stadium',
  'stadio-olimpico',
  'melbourne-cricket-ground',
  'nissan-stadium-yokohama',
  'santiago-bernabeu',
  'estadio-centenario',
  'estadio-nacional-de-chile',
  'narendra-modi-stadium',
]);

export const LIST_DEFS: ListDef[] = [
  {
    id: 'largest-capacity',
    title: 'Largest Stadiums by Capacity',
    shortTitle: 'Largest Capacity',
    eyebrow: 'Top 10 Seating Giants',
    description:
      'The ten highest-capacity permanent stadiums in the world—spanning India’s 132,000-seat cricket coliseum, Pyongyang’s scalloped island arena, and eight colossal 100,000+ American collegiate bowls.',
    metricLabel: 'Capacity',
    getMetric: (s) => formatNumber(s.capacity),
    filterSort: (stadiums) =>
      [...stadiums].sort((a, b) => b.capacity - a.capacity || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'football-cathedrals',
    title: 'Iconic Association Football Cathedrals',
    shortTitle: 'Football Cathedrals',
    eyebrow: 'Top 10 World Soccer Venues',
    description:
      'Association football’s most revered arenas across Europe, the Americas, Africa, and the Middle East—ranked by seating scale and global championship pedigree.',
    metricLabel: 'Capacity',
    getMetric: (s) => formatNumber(s.capacity),
    filterSort: (stadiums) =>
      stadiums
        .filter((s) => s.primary_sport_id === 'football-soccer')
        .sort((a, b) => b.capacity - a.capacity || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'american-football-bowls',
    title: '100,000+ & Giant American Football Bowls',
    shortTitle: 'American Football Bowls',
    eyebrow: 'Top 10 Gridiron Giants',
    description:
      'Every 100,000-seat American college football fortress alongside legendary open-air gridiron shrines like the Cotton Bowl and Rose Bowl.',
    metricLabel: 'Capacity',
    getMetric: (s) => formatNumber(s.capacity),
    filterSort: (stadiums) =>
      stadiums
        .filter((s) => s.primary_sport_id === 'american-football')
        .sort((a, b) => b.capacity - a.capacity || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'cricket-oval-giants',
    title: 'Cricket & Oval Giants',
    shortTitle: 'Cricket & Ovals',
    eyebrow: 'Top 10 Grand Oval Grounds',
    description:
      'Monumental circular and elliptical grounds built for Test cricket, Australian Rules Football, and massive Asian and Commonwealth stadium spectacles.',
    metricLabel: 'Capacity',
    getMetric: (s) => formatNumber(s.capacity),
    filterSort: (stadiums) =>
      stadiums
        .filter((s) => CRICKET_OVAL_IDS.has(s.id))
        .sort((a, b) => b.capacity - a.capacity || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'retractable-and-domes',
    title: 'Retractable Roof & Dome Venues',
    shortTitle: 'Retractable & Domes',
    eyebrow: 'Top 10 Climate-Controlled Arenas',
    description:
      'Engineering marvels equipped with motorized sliding trusses, iris-petal roof blades, or permanent climate-controlled domes—ranked by permanent seating capacity.',
    metricLabel: 'Roof · Capacity',
    getMetric: (s) => `${s.roof_type_id === 'retractable-roof' ? 'Retractable' : 'Dome'} · ${formatNumber(s.capacity)}`,
    filterSort: (stadiums) =>
      stadiums
        .filter((s) => s.roof_type_id === 'retractable-roof' || s.roof_type_id === 'fixed-dome')
        .sort((a, b) => b.capacity - a.capacity || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'oldest-historic',
    title: 'Oldest Surviving Historic Stadiums',
    shortTitle: 'Oldest Historic',
    eyebrow: 'Top 10 Enduring Grounds',
    description:
      'The ten earliest-opened active stadiums in the atlas—stretching from Lord’s Cricket Ground (1814) and the SCG (1848) through Anfield, Croke Park, and Twickenham.',
    metricLabel: 'Opened',
    getMetric: (s) => String(s.opened_year),
    filterSort: (stadiums) =>
      [...stadiums].sort((a, b) => a.opened_year - b.opened_year || a.rank - b.rank).slice(0, 10),
  },
  {
    id: 'record-attendance',
    title: 'Record-Breaking Attendance Venues',
    shortTitle: 'Record Attendance',
    eyebrow: 'Top 10 All-Time Crowds',
    description:
      'Stadiums that staged the largest verified crowds in human sporting and event history—led by Maracanã’s 199,854 crowd in 1950 and Rungrado’s 190,000 gathering.',
    metricLabel: 'All-Time Record',
    getMetric: (s) => formatOptionalNumber(s.record_attendance),
    filterSort: (stadiums) =>
      stadiums
        .filter((s) => s.record_attendance !== null)
        .sort((a, b) => (b.record_attendance ?? 0) - (a.record_attendance ?? 0) || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'olympic-world-cup',
    title: 'Olympic & World Cup Finals Stadiums',
    shortTitle: 'Olympic & World Cup',
    eyebrow: 'Top 10 Global Finals Venues',
    description:
      'Ten iconic championship stages that crowned FIFA World Cup, Olympic Games, or Cricket World Cup champions on the grandest global broadcast platforms.',
    metricLabel: 'Opened · Seats',
    getMetric: (s) => `${s.opened_year} · ${formatNumber(s.capacity)}`,
    filterSort: (stadiums) =>
      stadiums
        .filter((s) => OLYMPIC_WORLD_CUP_IDS.has(s.id))
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
