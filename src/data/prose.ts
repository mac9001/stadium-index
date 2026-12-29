import type { ListDef, Stadium } from '../types';
import {
  countriesMap,
  dataset,
  erasMap,
  formatCapacity,
  formatCost,
  formatNumber,
  formatYearSpan,
  getCapacityTierSummary,
  getEquivalentTownLabel,
  getGlobalAverages,
  regionsMap,
  roofTypesMap,
  sportsMap,
  surfacesMap,
} from './db';

export const REGION_GUIDES: Record<string, { overview: string; architecture: string; matchday: string }> = {
  'north-america': {
    overview:
      'North America unites two extraordinary stadium traditions: century-old 100,000-seat collegiate football bowls carved into campus landscapes and multibillion-dollar retractable NFL domes engineered for year-round entertainment alongside intimate Major League Baseball jewel boxes.',
    architecture:
      'From sunken concrete saucers like the Rose Bowl and Michigan Stadium to translucent ETFE mega-canopies at SoFi Stadium and Mercedes-Benz Stadium, North American designers routinely push long-span structural steel trusses, hanging 360-degree LED halos, and high-capacity concourse engineering.',
    matchday:
      'Game days frequently swell host towns by tens of thousands of tailgating spectators, demanding expansive interstate transit staging, rapid perimeter turnstile arrays, and multi-hour pre-game plazas that operate like temporary cities.',
  },
  europe: {
    overview:
      'Europe holds the densest concentration of historic football and rugby cathedrals on Earth, spanning tight Victorian-era brick neighborhood grounds in Britain to glowing pneumatic ETFE bowls in Munich, sliding-pitch complexes in London, and monumental national arenas in Paris, Madrid, and Rome.',
    architecture:
      'Strict urban footprints and post-1989 all-seater safety codes pushed European architects to pioneer steep multi-tier cantilevered stands, acoustic tensioned roof membranes, and subterranean natural-grass tray systems that keep spectators just meters from the touchline.',
    matchday:
      'Most European stadiums integrate directly with metro lines, commuter railways, and dense residential streets—allowing 60,000 to 90,000 supporters to arrive on foot and disperse rapidly via coordinated public transit waves after the final whistle.',
  },
  'south-america': {
    overview:
      'South American stadiums embody raw concrete monumentality and unmatched vocal fervor, led by historic FIFA World Cup temples in Rio de Janeiro, Buenos Aires, Montevideo, and Santiago alongside modern steel-and-marble arenas in São Paulo and Lima.',
    architecture:
      'Classic mid-century bowls favored deep cast-in-place reinforced concrete terraces and sweeping open-air ovals built to hold staggering standing crowds, while recent modernizations lowered pitches, removed athletics tracks, and added steep pitch-side rings.',
    matchday:
      'Copa Libertadores nights and Superclásico derbies test structural acoustics to their limits—exemplified by La Bombonera’s cantilevered three-tier walls physically vibrating under synchronized jumping crowds.',
  },
  asia: {
    overview:
      'Asia commands both the world’s largest permanent stadium capacity and its most diverse modern Olympic architecture, ranging from Ahmedabad’s 132,000-seat cricket coliseum and Pyongyang’s scalloped island bowl to Kengo Kuma’s timber-eaved Tokyo National Stadium and Beijing’s sculptural Bird’s Nest.',
    architecture:
      'Seismic resilience, monsoon drainage, and extreme summer humidity drive Asian stadium design—producing continuous ring canopies like Jakarta’s temu gelang roof, flexible steel diagrids, air-supported baseball domes, and breezy prefecture-timber eaves.',
    matchday:
      'Asian megacities pair colossal seating bowls with high-frequency metro interchanges capable of moving 80,000 to 130,000 fans efficiently during cricket World Cups, Asian Games, Koshien baseball weeks, and regional football finals.',
  },
  oceania: {
    overview:
      'Oceania’s stadium culture revolves around vast multi-purpose ovals and ultra-steep rectangular rugby cauldrons anchored in Melbourne, Sydney, Perth, Brisbane, and Auckland—delivering some of the highest per-capita sports attendance rates anywhere in the world.',
    architecture:
      'Iconic cricket and Australian Rules ovals such as the MCG and Optus Stadium span more than 160 meters across the turf, while convertible Olympic venues like Accor Stadium deploy retractable lower decks to shift seamlessly between oval athletics and rectangular rugby or football.',
    matchday:
      'Major Australian and New Zealand stadiums sit within walking distance of central business districts and parkland rail stations, enabling festive all-day Test cricket crowds and 100,000-fan AFL Grand Finals.',
  },
  africa: {
    overview:
      'Africa’s flagship stadiums blend bold cultural symbolism with high-altitude sporting drama—anchored by Johannesburg’s terracotta calabash FNB Stadium, Cape Town’s Table Mountain coastal bowl, and North Africa’s vast concrete cauldrons in Cairo and Alexandria.',
    architecture:
      'The 2010 FIFA World Cup catalyzed a landmark architectural generation featuring woven PTFE fiberglass wind facades, terracotta-cladded fire-ring roofs, and dramatic mountain-and-ocean sightline framing alongside classic mid-century Olympic bowls.',
    matchday:
      'International Africa Cup of Nations ties, Soweto derbies, and Springbok rugby Tests at 1,750-meter Highveld elevation create electrifying matchday soundscapes amplified by brass bands, vuvuzelas, and packed steep grandstands.',
  },
  'middle-east': {
    overview:
      'The Middle East fuses historic high-elevation football bowls on the Iranian plateau with next-generation desert microclimate stadiums engineered across Qatar and Saudi Arabia for global football tournaments.',
    architecture:
      'Signature venues reinterpret regional heritage at monumental scale—from King Fahd Sports City’s 24 tensile Bedouin tent spires and Lusail Stadium’s golden fanar-lantern diagrid to Azadi Stadium’s sunken parabolic earthwork bowl.',
    matchday:
      'Extreme desert heat accelerated innovations in solar-reflective canopies, passive shading geometry, and under-seat chilled-air jet nozzles that keep pitch temperatures comfortable even during intense championship nights.',
  },
};

export const SPORT_GUIDES: Record<string, { geometry: string; sightlines: string }> = {
  'football-soccer': {
    geometry:
      'International association football pitches measure roughly 105 by 68 meters, enabling rectangular four-sided bowls with steep rake angles up to 34–37 degrees that pull upper-deck fans close to the action.',
    sightlines:
      'Purpose-built football cathedrals omit running tracks so corner and goal-line terraces sit mere meters behind the advertising boards, creating acoustic pressure cookers ideal for rhythmic supporter chants.',
  },
  'american-football': {
    geometry:
      'American gridiron fields measure 120 yards (109.7 meters) end-to-end by 53.3 yards wide, favoring elongated sideline bowls and monumental multi-deck end zones capable of packing over 100,000 spectators around a compact turf rectangle.',
    sightlines:
      'Modern NFL venues integrate massive center-hung or 360-degree LED video boards, wide club concourses, and climate-controlled roofs, whereas historic college bowls maximize raw bench density and dramatic vertical walls of sound.',
  },
  cricket: {
    geometry:
      'Cricket requires the largest unobstructed turf footprint of any major stadium sport—typically circular or elliptical ovals spanning 140 to 175 meters across to accommodate 22-yard central pitches and sweeping outfield boundaries.',
    sightlines:
      'Because spectators sit farther from the central wicket than in rectangular arenas, great cricket venues prioritize elevated tiered sightlines, crisp white sight-screens behind bowlers, and vast shaded decks suited to five-day Test matches.',
  },
  baseball: {
    geometry:
      'Baseball is uniquely defined by asymmetric diamond geometry: identical 90-foot basepaths paired with bespoke outfield walls, bullpens, and urban street boundaries—from Boston’s 37-foot Green Monster to San Francisco’s McCovey Cove.',
    sightlines:
      'Ballparks orient home plate toward the northeast to keep afternoon sun out of batters’ eyes, stacking intimate upper decks directly over the infield foul lines for close-up views of pitching speed and double plays.',
  },
  rugby: {
    geometry:
      'Rugby union and rugby league pitches closely match soccer dimensions (roughly 100 meters plus in-goal zones by 68–70 meters), rewarding steep rectangular enclosures like Twickenham, Principality Stadium, and Suncorp Stadium.',
    sightlines:
      'Tight touchline clearances and overhanging acoustic roofs intensify scrums, try-line stands, and national anthem choruses, making dedicated rugby grounds some of the loudest arenas per spectator on Earth.',
  },
  'multi-sport-olympic': {
    geometry:
      'Multi-sport Olympic bowls wrap a 400-meter, eight- or nine-lane athletics track around an inner grass field, widening the elliptical footprint and demanding sweeping cantilevered roofs to span large clear distances.',
    sightlines:
      'Leading modern Olympic stadiums—including Stade de France and Accor Stadium—incorporate movable lower seating tiers that slide forward over the running track after the Games to restore intimate football and rugby sightlines.',
  },
};

export const ROOF_GUIDES: Record<string, string> = {
  'open-air':
    'Open-air stadiums celebrate direct sky exposure, natural turf sunlight, and weather drama—from sub-zero snowstorms at Lambeau Field and autumn gales at Soldier Field to golden sunset innings at Dodger Stadium and Fenway Park.',
  'partial-canopy':
    'Partial canopy designs balance spectator comfort with natural pitch health: cantilevered steel trusses, suspension arches, or tensioned cable membranes shade seating tiers and trap crowd acoustics while leaving the central field open to sunlight and rain.',
  'retractable-roof':
    'Retractable-roof stadiums represent kinetic structural engineering at civic scale—moving thousands of metric tons of steel trusses, translucent ETFE panels, or camera-iris roof blades across massive spans in 12 to 25 minutes.',
  'fixed-dome':
    'Fixed domes and translucent mega-canopy enclosures guarantee year-round climate stability, acoustic amplification, and weatherproof scheduling for Super Bowls, Final Fours, concerts, and winter leagues—often pairing with roll-out turf trays or synthetic carpets.',
};

export const SURFACE_GUIDES: Record<string, string> = {
  'natural-grass':
    'Traditional natural grass delivers authentic ball bounce, cooler surface temperatures, and classic slide traction, supported beneath top stadiums by layered sand-gravel rootzones, vacuum sub-air drainage, and seasonal overseeding.',
  'hybrid-turf':
    'Hybrid turf weaves millions of synthetic polyethylene fibers roughly 18 centimeters deep into natural soil-grown grass, binding root systems together so pitches endure intense Champions League, Premier League, and international rugby calendars without tearing.',
  'artificial-turf':
    'Third-generation synthetic turf systems combine resilient monofilament blades with rubber-and-sand infill shock pads, enabling heavy multi-event turnover inside domed NFL arenas, sub-arctic Canadian venues, and high-frequency urban stadiums.',
  'dirt-and-grass':
    'Classic baseball surfaces pair manicured Kentucky bluegrass or Bermuda outfield turf with finely graded clay-sand infield skin, crushed-brick warning tracks, and precision-sloped pitcher’s mounds tailored to each ballpark’s climate.',
};

export const ERA_GUIDES: Record<string, string> = {
  'historic-pre-1950':
    'Pre-1950 stadiums form the living bedrock of global sport—many continuously expanded across a century from Victorian wooden pavilions, early steel jewel boxes, and sunken collegiate earthworks into protected civic monuments.',
  'mid-century':
    'Between 1950 and 1979, reinforced concrete engineering and the television boom produced iconic monumental bowls—including Maracanã, Camp Nou, Estadio Azteca, Dodger Stadium, Arrowhead Stadium, and the Louisiana Superdome.',
  'late-20th-century':
    'The 1980s and 1990s ushered in modern all-seater safety standards, pioneering motorized retractable roofs (Rogers Centre, Johan Cruijff ArenA, Principality Stadium), and landmark national bowls built for World Cups and Commonwealth Games.',
  '2000s':
    'Millennium-era stadiums transformed sports venues into civic architectural sculptures—introducing Wembley’s 133-meter steel arch, Allianz Arena’s illuminated ETFE cushions, Beijing’s Bird’s Nest, and AT&T Stadium’s monumental arches.',
  modern:
    'Since 2010, next-generation stadiums have fused net-zero solar engineering, translucent ETFE mega-canopies, subterranean sliding grass vaults, and 360-degree LED video halos into year-round urban entertainment districts.',
};

export function buildGroupStats(items: Stadium[]) {
  const count = items.length;
  const totalSeats = items.reduce((acc, s) => acc + s.capacity, 0);
  const avgCapacity = Math.round(totalSeats / Math.max(1, count));
  const withCost = items.filter((s) => s.construction_cost_usd_m !== null);
  const avgCostUsdM =
    withCost.length > 0
      ? Math.round(
          withCost.reduce((acc, s) => acc + (s.construction_cost_usd_m ?? 0), 0) / withCost.length
        )
      : null;
  const enclosedCount = items.filter(
    (s) => s.roof_type_id === 'retractable-roof' || s.roof_type_id === 'fixed-dome'
  ).length;
  const largest = [...items].sort((a, b) => b.capacity - a.capacity || a.rank - b.rank)[0] ?? null;
  const withRecord = items.filter((s) => s.record_attendance !== null);
  const recordHolder =
    [...withRecord].sort((a, b) => (b.record_attendance ?? 0) - (a.record_attendance ?? 0) || a.rank - b.rank)[0] ??
    null;
  const oldest = [...items].sort((a, b) => a.opened_year - b.opened_year || a.rank - b.rank)[0] ?? null;
  const costliest =
    [...withCost].sort((a, b) => (b.construction_cost_usd_m ?? 0) - (a.construction_cost_usd_m ?? 0))[0] ?? null;

  return {
    count,
    totalSeats,
    avgCapacity,
    avgCostUsdM,
    enclosedCount,
    largest,
    recordHolder,
    oldest,
    costliest,
  };
}

export function buildStadiumFaqs(stadium: Stadium): Array<{ q: string; a: string }> {
  const region = regionsMap.get(stadium.region_id);
  const sport = sportsMap.get(stadium.primary_sport_id);
  const roof = roofTypesMap.get(stadium.roof_type_id);
  const surface = surfacesMap.get(stadium.surface_id);
  const era = erasMap.get(stadium.era_id);

  return [
    {
      q: `What is the seating capacity and all-time attendance record of ${stadium.name}?`,
      a: `${stadium.name} holds a permanent seating capacity of ${formatCapacity(stadium.capacity)} (${stadium.capacity_tier} tier), ranking #${stadium.capacity_rank} among the ${dataset.counts.stadiums} venues in Stadium Index.${stadium.record_attendance !== null ? ` Its highest verified attendance record stands at ${formatNumber(stadium.record_attendance)} spectators (#${stadium.record_rank} globally).` : ' An audited all-event single-crowd attendance record is not separately published across primary venue references.'}`,
    },
    {
      q: `Where is ${stadium.name} located and who plays there?`,
      a: `${stadium.name} is situated in ${stadium.city}, ${stadium.country_name} (${region?.name ?? stadium.region_name}) at coordinates ${stadium.lat.toFixed(3)}°, ${stadium.lon.toFixed(3)}°. Its primary sport is ${sport?.name ?? stadium.primary_sport_id}, and its home tenants include ${stadium.home_tenants}.`,
    },
    {
      q: `When did ${stadium.name} open and how much did it cost?`,
      a: `${stadium.name} opened in ${stadium.opened_year}${stadium.renovated_year ? ` and underwent a major redevelopment completed in ${stadium.renovated_year}` : ''}, placing it in the ${era?.name ?? stadium.era_id} architectural era (#${stadium.age_rank} oldest in this atlas).${stadium.construction_cost_usd_m !== null ? ` Its benchmark construction or major redevelopment investment totals roughly ${formatCost(stadium.construction_cost_usd_m)} (#${stadium.cost_rank} overall).` : ' Public references report differing project cost figures depending on municipal infrastructure and financing scope.'}`,
    },
    {
      q: `What roof structure and playing surface does ${stadium.name} use?`,
      a: `The stadium features a ${roof?.name ?? stadium.roof_type_id} enclosure over a ${surface?.name ?? stadium.surface_id} playing surface. ${stadium.architecture_note}`,
    },
    {
      q: `What historic sporting events have taken place at ${stadium.name}?`,
      a: `${stadium.history_note}`,
    },
    {
      q: `How quickly can a full crowd exit ${stadium.name}?`,
      a: `At 100% capacity (${formatNumber(stadium.capacity)} spectators—${getEquivalentTownLabel(stadium.capacity)}), a modern egress rate of 5,000 fans per minute clears the seating bowl in approximately ${Math.ceil(stadium.capacity / 5000)} minutes. Use the interactive Crowd Fill & Egress Estimator on this page to model custom attendance levels and gate flow rates.`,
    },
  ];
}

export function buildStadiumEditorial(stadium: Stadium) {
  const globalAvg = getGlobalAverages();
  const region = regionsMap.get(stadium.region_id);
  const sport = sportsMap.get(stadium.primary_sport_id);
  const roof = roofTypesMap.get(stadium.roof_type_id);
  const surface = surfacesMap.get(stadium.surface_id);
  const era = erasMap.get(stadium.era_id);

  const delta = stadium.capacity - globalAvg.capacity;
  const capacityComparison =
    delta > 3000
      ? `${formatNumber(delta)} seats above the ${dataset.counts.stadiums}-stadium global average of ${formatNumber(globalAvg.capacity)}`
      : delta < -3000
        ? `${formatNumber(Math.abs(delta))} seats below the ${dataset.counts.stadiums}-stadium global average of ${formatNumber(globalAvg.capacity)}`
        : `closely aligned with the ${dataset.counts.stadiums}-stadium global average of ${formatNumber(globalAvg.capacity)}`;

  const recordNote =
    stadium.record_attendance === null
      ? 'Primary venue references do not publish a single audited all-event attendance peak separate from regular seating disclosures.'
      : stadium.record_attendance - stadium.capacity > 0
        ? `Its all-time attendance mark of ${formatNumber(stadium.record_attendance)} exceeded modern seated capacity by ${formatNumber(stadium.record_attendance - stadium.capacity)} spectators—reflecting historic standing terraces, temporary tournament seating, or special concert configurations.`
        : `Its verified attendance high of ${formatNumber(stadium.record_attendance)} matches its strict modern all-seater sellout configuration.`;

  const costClause =
    stadium.construction_cost_usd_m !== null
      ? ` with a benchmark build or major modernization figure of ${formatCost(stadium.construction_cost_usd_m)}`
      : '';
  const rankParts = [
    `#${stadium.capacity_rank} in capacity`,
    ...(stadium.record_rank !== null ? [`#${stadium.record_rank} in record attendance`] : []),
    `#${stadium.age_rank} in age`,
    ...(stadium.cost_rank !== null ? [`#${stadium.cost_rank} in investment scale`] : []),
  ];

  const scaleAnalysis = `${stadium.name} seats ${formatNumber(stadium.capacity)} spectators (${stadium.capacity_tier} tier), placing it ${capacityComparison}. ${getCapacityTierSummary(stadium.capacity_tier)} ${recordNote} Opened in ${formatYearSpan(stadium.opened_year, stadium.renovated_year)}${costClause}, it ranks ${rankParts.join(', ')} across Stadium Index.`;

  return {
    scaleAnalysis,
    regionGuide: REGION_GUIDES[stadium.region_id] ?? REGION_GUIDES.europe,
    sportGuide: SPORT_GUIDES[stadium.primary_sport_id] ?? SPORT_GUIDES['football-soccer'],
    roofGuide: ROOF_GUIDES[stadium.roof_type_id] ?? ROOF_GUIDES['partial-canopy'],
    surfaceGuide: SURFACE_GUIDES[stadium.surface_id] ?? SURFACE_GUIDES['natural-grass'],
    eraGuide: ERA_GUIDES[stadium.era_id] ?? ERA_GUIDES.modern,
    labels: {
      region: region?.name ?? stadium.region_name,
      sport: sport?.name ?? stadium.primary_sport_id,
      roof: roof?.name ?? stadium.roof_type_id,
      surface: surface?.name ?? stadium.surface_id,
      era: era?.name ?? stadium.era_id,
    },
  };
}

export function buildGroupFaqs(
  kind: 'region' | 'sport' | 'roof-type' | 'surface' | 'era' | 'country',
  name: string,
  items: Stadium[]
): Array<{ q: string; a: string }> {
  const stats = buildGroupStats(items);
  const globalAvg = getGlobalAverages();
  const sampleNames = items.slice(0, 5).map((s) => s.name).join(', ');
  const delta = stats.avgCapacity - globalAvg.capacity;
  const deltaText =
    delta > 0
      ? `${formatNumber(delta)} seats above`
      : delta < 0
        ? `${formatNumber(Math.abs(delta))} seats below`
        : 'equal to';

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `How many ${kind === 'country' ? `stadiums in ${name}` : `${name} stadiums`} are profiled in Stadium Index?`,
      a: `This dossier tracks ${stats.count} iconic venue${stats.count === 1 ? '' : 's'} totaling ${formatNumber(stats.totalSeats)} permanent seats, including ${sampleNames}${items.length > 5 ? ', and additional arenas detailed in the comparison table below' : ''}.`,
    },
    {
      q: `What is the average seating capacity for ${name} stadiums?`,
      a: `Venues in this collection average ${formatNumber(stats.avgCapacity)} seats—${deltaText} the ${dataset.counts.stadiums}-stadium global average of ${formatNumber(globalAvg.capacity)} seats${stats.avgCostUsdM !== null ? `—with an average benchmark build or modernization investment of ${formatCost(stats.avgCostUsdM)}` : ''}.`,
    },
  ];

  if (stats.largest && stats.recordHolder && stats.recordHolder.record_attendance !== null) {
    faqs.push({
      q: `Which ${kind === 'country' ? `stadium in ${name}` : `${name} venue`} has the largest capacity and biggest single crowd?`,
      a: `${stats.largest.name} (${stats.largest.city}) leads permanent capacity at ${formatCapacity(stats.largest.capacity)}, while ${stats.recordHolder.name} holds the group’s all-time attendance record at ${formatNumber(stats.recordHolder.record_attendance)} spectators.`,
    });
  }

  if (stats.oldest && stats.costliest && stats.costliest.construction_cost_usd_m !== null) {
    faqs.push({
      q: `Which stadium is the oldest and which represents the largest construction investment?`,
      a: `${stats.oldest.name} anchors the earliest opening date (${stats.oldest.opened_year}), while ${stats.costliest.name} leads construction and redevelopment investment at approximately ${formatCost(stats.costliest.construction_cost_usd_m)}.`,
    });
  }

  return faqs;
}

export function buildGroupEditorial(
  kind: 'region' | 'sport' | 'roof-type' | 'surface' | 'era' | 'country',
  id: string,
  name: string,
  items: Stadium[]
): string[] {
  const stats = buildGroupStats(items);
  const globalAvg = getGlobalAverages();
  const paragraphs: string[] = [];

  if (kind === 'region') {
    const g = REGION_GUIDES[id];
    if (g) paragraphs.push(g.overview, g.architecture, g.matchday);
  } else if (kind === 'sport') {
    const g = SPORT_GUIDES[id];
    if (g) paragraphs.push(g.geometry, g.sightlines);
    paragraphs.push(
      `Across the ${stats.count} ${name} arenas profiled here, total permanent capacity reaches ${formatNumber(stats.totalSeats)} seats—averaging ${formatNumber(stats.avgCapacity)} seats per venue compared to the global atlas mean of ${formatNumber(globalAvg.capacity)}.`
    );
  } else if (kind === 'roof-type') {
    if (ROOF_GUIDES[id]) paragraphs.push(ROOF_GUIDES[id]);
    paragraphs.push(
      `Roof selection shapes both pitch agronomy and matchday sound levels. The ${stats.count} ${name} stadiums in this index span ${formatNumber(stats.totalSeats)} combined seats and average ${formatCost(stats.avgCostUsdM)} in benchmark construction or redevelopment investment.`
    );
  } else if (kind === 'surface') {
    if (SURFACE_GUIDES[id]) paragraphs.push(SURFACE_GUIDES[id]);
    paragraphs.push(
      `Maintaining elite playing surfaces under high-density fixtures requires coordinated drainage, grow-lighting, and climate engineering. The ${stats.count} stadiums utilizing ${name} hold ${formatNumber(stats.totalSeats)} combined seats across multiple global regions.`
    );
  } else if (kind === 'era') {
    if (ERA_GUIDES[id]) paragraphs.push(ERA_GUIDES[id]);
    paragraphs.push(
      `Spanning ${stats.count} iconic venues and ${formatNumber(stats.totalSeats)} permanent seats, this ${name} cohort illustrates how structural steel, prestressed concrete, and spectator safety codes transformed mass sporting architecture.`
    );
  } else if (kind === 'country') {
    const country = countriesMap.get(id);
    const region = country ? regionsMap.get(country.region_id) : undefined;
    if (country && REGION_GUIDES[country.region_id]) {
      paragraphs.push(REGION_GUIDES[country.region_id].overview);
      paragraphs.push(REGION_GUIDES[country.region_id].architecture);
    }
    const highlights = items
      .slice(0, 3)
      .map((s) => `${s.name} in ${s.city} (${formatCapacity(s.capacity)}, opened ${s.opened_year}): ${s.summary} ${s.history_note}`)
      .join(' ');
    paragraphs.push(
      `Within ${name}${region ? ` (${region.name})` : ''}, Stadium Index catalogs ${stats.count} landmark stadium${stats.count === 1 ? '' : 's'} totaling ${formatNumber(stats.totalSeats)} seats, with an average capacity of ${formatNumber(stats.avgCapacity)}. ${highlights}`
    );
  }

  if (stats.largest && stats.oldest && stats.recordHolder && stats.recordHolder.record_attendance !== null) {
    paragraphs.push(
      `Quantitative snapshot for ${name}: ${stats.largest.name} leads permanent seating capacity at ${formatCapacity(stats.largest.capacity)}, ${stats.recordHolder.name} claims the single-event crowd record at ${formatNumber(stats.recordHolder.record_attendance)}, and ${stats.oldest.name} anchors the collection’s earliest heritage from ${stats.oldest.opened_year}. ${stats.enclosedCount} of ${stats.count} profiled venue${stats.count === 1 ? ' features' : 's feature'} a retractable roof or permanent dome.`
    );
  }

  return paragraphs;
}

export function buildListEditorial(list: ListDef, items: Stadium[]): {
  paragraphs: string[];
  faqs: Array<{ q: string; a: string }>;
} {
  const stats = buildGroupStats(items);
  const top = items[0];
  const second = items[1];
  const regionsRepresented = new Set(items.map((s) => s.region_name));
  const sportsRepresented = new Set(items.map((s) => sportsMap.get(s.primary_sport_id)?.name ?? s.primary_sport_id));

  const paragraphs = [
    `${list.description} Across these ten featured stadiums, combined permanent capacity totals ${formatNumber(stats.totalSeats)} seats—averaging ${formatNumber(stats.avgCapacity)} spectators per venue with ${stats.enclosedCount} fully enclosed or retractable-roof arenas.`,
    `${top ? `${top.name} (${top.city}, ${top.country_name}) ranks #1 at ${list.getMetric(top)}, ` : ''}${second ? `followed closely by ${second.name} (${second.city}, ${second.country_name}) at ${list.getMetric(second)}. ` : ''}Together, this Top 10 spans ${regionsRepresented.size} world region${regionsRepresented.size === 1 ? '' : 's'} (${Array.from(regionsRepresented).join(', ')}) and ${sportsRepresented.size} major sporting discipline${sportsRepresented.size === 1 ? '' : 's'} (${Array.from(sportsRepresented).join(', ')}).`,
    `Comparing stadiums across eras reveals how safety conversions and multi-use design changed raw numbers. Pre-1990 standing terraces at Maracanã, Salt Lake Stadium, and Ibrox once packed well over 115,000 fans into compact footprints, whereas twenty-first-century arenas trade peak standing density for individual bucket seats, unobstructed sightlines, acoustic roof rings, and rapid concourse egress.`,
  ];

  const faqs = [
    {
      q: `Which stadium ranks #1 on ${list.title}?`,
      a: top
        ? `${top.name} in ${top.city}, ${top.country_name} takes the #1 position with ${list.getMetric(top)}, backed by a permanent seating capacity of ${formatCapacity(top.capacity)} and an opening year of ${top.opened_year}.`
        : 'This collection currently contains no matching entries.',
    },
    {
      q: `How is ${list.title} compiled and sorted?`,
      a: `${list.description} Rankings are computed deterministically from normalized primary metrics stored in the Stadium Index SQLite database (${dataset.counts.stadiums} profiled venues).`,
    },
    {
      q: `Which regions and sports are represented in this Top 10?`,
      a: `This ranking encompasses ${Array.from(regionsRepresented).join(', ')} across ${Array.from(sportsRepresented).join(', ')}, totaling ${formatNumber(stats.totalSeats)} permanent seats.`,
    },
  ];

  return { paragraphs, faqs };
}

export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'What is the largest stadium in the world by seating capacity?',
    a: 'Narendra Modi Stadium in Ahmedabad, India is the world’s largest stadium by permanent seating capacity at 132,000 seats, followed by Pyongyang’s Rungrado 1st of May Stadium (114,000) and Michigan Stadium in Ann Arbor (107,601).',
  },
  {
    q: 'How does the interactive Crowd Fill & Egress Estimator work?',
    a: 'Every stadium page features a true-scale SVG capacity comparator paired with live Attendance Percentage (50–100%) and Gate Flow Rate (2,000–12,000 fans per minute) sliders. Adjusting the controls immediately recalculates live spectators inside the bowl, estimated full-bowl egress clearance time in minutes, and an equivalent real-world town population.',
  },
  {
    q: 'Why do historic record attendances often exceed current stadium capacities?',
    a: 'Before modern all-seater safety regulations and luxury suite decks were introduced in the late twentieth century, venues such as Maracanã (199,854 in 1950), Salt Lake Stadium (131,781), and Santiago Bernabéu (129,690) featured vast standing concrete terraces that held tens of thousands more fans than today’s individual-seat layouts.',
  },
  {
    q: 'How does Stadium Index classify roof structures and playing surfaces?',
    a: 'Every stadium in our normalized SQLite database is classified across 7 regions, 6 primary sports, 4 roof types (Open Air, Partial Canopy, Retractable Roof, Fixed Dome), 4 playing surfaces (Natural Grass, Hybrid Turf, Artificial Turf, Dirt & Grass), and 5 architectural eras from Pre-1950 through Modern 2010–present.',
  },
];
