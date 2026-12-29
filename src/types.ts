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
  /** Highest verified crowd; null when no reliable figure could be confirmed. */
  record_attendance: number | null;
  opened_year: number;
  renovated_year: number | null;
  construction_cost_usd_m: number;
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
  cost_rank: number;
  crosslinks: StadiumCrosslink[];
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
