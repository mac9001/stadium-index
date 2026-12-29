import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { StadiumCard } from '../components/StadiumCard';
import { StadiumMap } from '../components/StadiumMap';
import {
  countriesMap,
  dataset,
  erasMap,
  formatCost,
  formatNumber,
  formatOptionalNumber,
  regionsMap,
  roofTypesMap,
  sportsMap,
  surfacesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

export type GroupKind = 'region' | 'sport' | 'roof-type' | 'surface' | 'era' | 'country';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.stadiums;
  let peers: Array<{ id: string; name: string; href: string }> = [];
  let parentRegion: { id: string; name: string } | undefined;

  if (kind === 'region') {
    const r = id ? regionsMap.get(id) : undefined;
    if (!r) return <NotFound label="region" id={id} />;
    title = r.name;
    eyebrow = 'Regional Stadium Atlas';
    description = r.description;
    items = dataset.stadiums.filter((s) => s.region_id === r.id);
    peers = dataset.regions.filter((x) => x.id !== r.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/regions/${x.id}/`,
    }));
  } else if (kind === 'sport') {
    const sp = id ? sportsMap.get(id) : undefined;
    if (!sp) return <NotFound label="sport" id={id} />;
    title = sp.name;
    eyebrow = 'Primary Stadium Sport';
    description = sp.description;
    items = dataset.stadiums.filter((s) => s.primary_sport_id === sp.id);
    peers = dataset.sports.filter((x) => x.id !== sp.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/sports/${x.id}/`,
    }));
  } else if (kind === 'roof-type') {
    const rf = id ? roofTypesMap.get(id) : undefined;
    if (!rf) return <NotFound label="roof type" id={id} />;
    title = rf.name;
    eyebrow = 'Roof & Enclosure Architecture';
    description = rf.description;
    items = dataset.stadiums.filter((s) => s.roof_type_id === rf.id);
    peers = dataset.roofTypes.filter((x) => x.id !== rf.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/roof-types/${x.id}/`,
    }));
  } else if (kind === 'surface') {
    const sf = id ? surfacesMap.get(id) : undefined;
    if (!sf) return <NotFound label="playing surface" id={id} />;
    title = sf.name;
    eyebrow = 'Playing Surface Taxonomy';
    description = sf.description;
    items = dataset.stadiums.filter((s) => s.surface_id === sf.id);
    peers = dataset.surfaces.filter((x) => x.id !== sf.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/surfaces/${x.id}/`,
    }));
  } else if (kind === 'era') {
    const e = id ? erasMap.get(id) : undefined;
    if (!e) return <NotFound label="era" id={id} />;
    title = e.name;
    eyebrow = 'Architectural Opening Era';
    description = e.description;
    items = dataset.stadiums.filter((s) => s.era_id === e.id);
    peers = dataset.eras.filter((x) => x.id !== e.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/eras/${x.id}/`,
    }));
  } else {
    const co = id ? countriesMap.get(id) : undefined;
    if (!co) return <NotFound label="country" id={id} />;
    title = co.name;
    parentRegion = regionsMap.get(co.region_id);
    eyebrow = `Country Profile · ${parentRegion?.name ?? co.region_id}`;
    description = `Profiled iconic stadiums located in ${co.name}, with coordinates, permanent seating capacity, all-time record attendance, roof and turf specifications, and historical notes.`;
    items = dataset.stadiums.filter((s) => s.country_id === co.id);
    peers = dataset.countries
      .filter((x) => x.region_id === co.region_id && x.id !== co.id)
      .map((x) => ({
        id: x.id,
        name: x.name,
        href: `/countries/${x.id}/`,
      }));
  }

  const sortedItems = [...items].sort((a, b) => b.capacity - a.capacity || a.rank - b.rank);
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);
  const mapStadiums =
    kind === 'country' && parentRegion
      ? dataset.stadiums.filter((s) => s.region_id === parentRegion.id)
      : sortedItems;

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Stadium Index</Link>
        <span aria-hidden="true">/</span>
        {parentRegion ? (
          <>
            <Link to={`/regions/${parentRegion.id}/`}>{parentRegion.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : (
          <>
            <Link to="/stadiums/">Stadiums</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} Stadiums</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Venues</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Combined Seats</dt>
            <dd>{formatNumber(stats.totalSeats)}</dd>
          </div>
          <div>
            <dt>Avg Capacity</dt>
            <dd>{formatNumber(stats.avgCapacity)}</dd>
          </div>
          <div>
            <dt>Avg Cost</dt>
            <dd>{formatCost(stats.avgCostUsdM)}</dd>
          </div>
          <div>
            <dt>Roofed / Domes</dt>
            <dd>{stats.enclosedCount}</dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <StadiumMap
          stadiums={mapStadiums}
          focusStadium={kind === 'country' && sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom
          height={380}
        />
      </section>

      <section className="stadium-grid">
        {sortedItems.map((s) => (
          <StadiumCard key={s.id} stadium={s} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} stadiums ranked by permanent seating capacity`}
        headers={['Stadium', 'Country', 'Sport', 'Roof', 'Surface', 'Capacity', 'Record', 'Opened']}
        rows={sortedItems.map((s) => ({
          key: s.id,
          header: <Link to={`/stadiums/${s.id}/`}>{s.name}</Link>,
          numericIndices: [5, 6, 7],
          cells: [
            <Link key="country" to={`/countries/${s.country_id}/`}>{s.country_name}</Link>,
            sportsMap.get(s.primary_sport_id)?.name ?? s.primary_sport_id,
            roofTypesMap.get(s.roof_type_id)?.name ?? s.roof_type_id,
            surfacesMap.get(s.surface_id)?.name ?? s.surface_id,
            <span key="cap" className="mono">{formatNumber(s.capacity)}</span>,
            <span key="rec" className="mono">{formatOptionalNumber(s.record_attendance)}</span>,
            <span key="yr" className="mono">{s.opened_year}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Architectural &amp; Matchday Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related {kind === 'country' ? 'Countries in Region' : 'Categories'}</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in Stadium Index.</p>
        <Link to="/stadiums/" className="btn-primary">
          Browse All Stadiums
        </Link>
      </div>
    </div>
  );
}
