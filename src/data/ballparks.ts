import type { Ballpark3DEntry, SmallBallpark } from '../types';
import { dataset, stadiumsMap } from './db';

export const smallBallparksMap = new Map<string, SmallBallpark>(dataset.smallBallparks.map((b) => [b.id, b]));
export const ballparks3dMap = new Map<string, Ballpark3DEntry>(dataset.ballparks3d.map((b) => [b.page, b]));

/** What a card needs to know about a ballpark, large or small. */
export interface BallparkCardData {
  id: string;
  name: string;
  place: string;
  capacity: number;
  opened: number;
  home: string;
  href: string;
  view: Ballpark3DEntry | undefined;
}

export function getBallparkCard(id: string): BallparkCardData {
  const small = smallBallparksMap.get(id);
  if (small) {
    return {
      id,
      name: small.name,
      place: `${small.city}, ${small.state}`,
      capacity: small.capacity,
      opened: small.opened_year,
      home: small.team,
      href: `/ballparks/${id}/`,
      view: ballparks3dMap.get(id),
    };
  }
  const s = stadiumsMap.get(id);
  if (!s) throw new Error(`Unknown ballpark: ${id}`);
  return {
    id,
    name: s.name,
    place: s.country_id === 'us' ? s.city : `${s.city}, ${s.country_name}`,
    capacity: s.capacity,
    opened: s.opened_year,
    home: s.home_tenants,
    href: `/stadiums/${id}/`,
    view: ballparks3dMap.get(id),
  };
}

export interface OrganizationStep {
  level: string;
  team: string;
  league: string;
  park: string | null;
  text: string;
}

/** The White Sox system from the major league club down. Affiliates checked for the 2026 season. */
export const WHITE_SOX_SYSTEM: OrganizationStep[] = [
  {
    level: 'Major League',
    team: 'Chicago White Sox',
    league: 'American League Central',
    park: 'rate-field',
    text: 'The goal of every player below. The ballpark on the South Side opened in 1991, across 35th Street from the old Comiskey Park.',
  },
  {
    level: 'Triple-A',
    team: 'Charlotte Knights',
    league: 'International League',
    park: 'truist-field',
    text: 'The last step before Chicago. Players called up during the season usually come from here.',
  },
  {
    level: 'Double-A',
    team: 'Birmingham Barons',
    league: 'Southern League',
    park: 'regions-field',
    text: 'The longest partner of the White Sox: Birmingham has been their Double-A team since 1986.',
  },
  {
    level: 'High-A',
    team: 'Winston-Salem Dash',
    league: 'South Atlantic League',
    park: 'truist-stadium',
    text: 'Part of the system since 1997, and in this ballpark since 2010.',
  },
  {
    level: 'Single-A',
    team: 'Kannapolis Cannon Ballers',
    league: 'Carolina League',
    park: 'atrium-health-ballpark',
    text: 'For most young players the first team with a full season of games. Kannapolis joined the system in 2001.',
  },
  {
    level: 'Rookie, Arizona',
    team: 'Arizona Complex League White Sox',
    league: 'Arizona Complex League',
    park: 'camelback-ranch',
    text: 'Newly signed players start here, at the same complex where the big club holds spring training.',
  },
  {
    level: 'Rookie, Dominican Republic',
    team: 'Dominican Summer League White Sox',
    league: 'Dominican Summer League',
    park: null,
    text: 'The first stop for many players signed in Latin America. The team is based in Boca Chica, near Santo Domingo, where the club broke ground on a new academy in August 2025. There is no 3D view of it yet.',
  },
];

export const WHITE_SOX_SOURCES = [
  'https://www.baseball-reference.com/minors/affiliate.cgi?id=CHW',
  'https://www.mlb.com/news/chicago-white-sox-minor-league-ballparks',
  'https://en.wikipedia.org/wiki/List_of_Chicago_White_Sox_minor_league_affiliates',
  'https://en.wikipedia.org/wiki/Dominican_Summer_League_White_Sox',
  'https://soxon35th.com/white-sox-break-ground-on-new-facility-in-the-dominican-republic',
];

export const CHICAGO_BALLPARKS = [
  'wrigley-field',
  'rate-field',
  'wintrust-field',
  'impact-field',
  'northwestern-medicine-field',
  'slammers-stadium',
  'steel-yard',
  'ozinga-field',
];
