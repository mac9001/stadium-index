export interface Region {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Sport {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface RoofType {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Surface {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Era {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  region_id: string;
}

export type CrosslinkSite = 'landmark' | 'bridge' | 'castle' | 'school';

export interface StadiumCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export type CapacityTier = 'Colossus' | 'Super-Bowl' | 'Major' | 'Intimate Icon';

export interface Stadium {
  rank: number;
  id: string;
  name: string;
  city: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  region_id: string;
  region_name: string;
  primary_sport_id: string;
  roof_type_id: string;
  surface_id: string;
  era_id: string;
  capacity: number;
  record_attendance: number | null;
  opened_year: number;
  renovated_year: number | null;
  construction_cost_usd_m: number | null;
  home_tenants: string;
  lat: number;
  lon: number;
  wikipedia_slug: string;
  summary: string;
  architecture_note: string;
  history_note: string;
  capacity_tier: CapacityTier;
  capacity_rank: number;
  record_rank: number | null;
  age_rank: number;
  cost_rank: number | null;
  crosslinks: StadiumCrosslink[];
}

export type BallparkLevel = 'Triple-A' | 'Double-A' | 'High-A' | 'Single-A' | 'Rookie' | 'Independent';

/** A minor league or independent ballpark. Not part of the capacity ranking. */
export interface SmallBallpark {
  id: string;
  name: string;
  city: string;
  state: string;
  team: string;
  league: string;
  level: BallparkLevel;
  opened_year: number;
  capacity: number;
  capacity_note: string | null;
  left_ft: number;
  center_ft: number;
  right_ft: number;
  cost_usd_m: number | null;
  lat: number;
  lon: number;
  summary: string;
  history_note: string;
  sources: string[];
}

/** A ballpark with a 3D view. Written by scripts/add-ballpark.mjs, one file per park in viewer/parks. */
export interface Ballpark3DEntry {
  page: string;
  folder: string;
  version: string;
  megabytes: number;
  sections: number;
}

export interface StadiumsDataset {
  generatedAt: string;
  counts: {
    stadiums: number;
    regions: number;
    sports: number;
    roofTypes: number;
    surfaces: number;
    eras: number;
    countries: number;
    totalSeats: number;
    crosslinks: number;
  };
  regions: Region[];
  sports: Sport[];
  roofTypes: RoofType[];
  surfaces: Surface[];
  eras: Era[];
  countries: Country[];
  stadiums: Stadium[];
  smallBallparks: SmallBallpark[];
  ballparks3d: Ballpark3DEntry[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (stadium: Stadium) => string;
  filterSort: (stadiums: Stadium[]) => Stadium[];
}
