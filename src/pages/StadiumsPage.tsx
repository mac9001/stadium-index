import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { StadiumCard } from '../components/StadiumCard';
import {
  dataset,
  erasMap,
  formatCost,
  formatNumber,
  roofTypesMap,
  sportsMap,
  surfacesMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'rank' | 'capacity' | 'record' | 'oldest' | 'newest' | 'cost' | 'name';

export function StadiumsPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [regionId, setRegionId] = useState('all');
  const [sportId, setSportId] = useState('all');
  const [roofId, setRoofId] = useState('all');
  const [surfaceId, setSurfaceId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [colossusOnly, setColossusOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.stadiums.filter((s) => {
      if (regionId !== 'all' && s.region_id !== regionId) return false;
      if (sportId !== 'all' && s.primary_sport_id !== sportId) return false;
      if (roofId !== 'all' && s.roof_type_id !== roofId) return false;
      if (surfaceId !== 'all' && s.surface_id !== surfaceId) return false;
      if (eraId !== 'all' && s.era_id !== eraId) return false;
      if (colossusOnly && s.capacity < 100000) return false;
      if (q) {
        const hay = `${s.name} ${s.city} ${s.country_name} ${s.home_tenants} ${s.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'capacity') return b.capacity - a.capacity || a.rank - b.rank;
      if (sortBy === 'record') {
        if (a.record_attendance === null && b.record_attendance === null) return a.rank - b.rank;
        if (a.record_attendance === null) return 1;
        if (b.record_attendance === null) return -1;
        return b.record_attendance - a.record_attendance || a.rank - b.rank;
      }
      if (sortBy === 'oldest') return a.opened_year - b.opened_year || a.rank - b.rank;
      if (sortBy === 'newest') return b.opened_year - a.opened_year || a.rank - b.rank;
      if (sortBy === 'cost') {
        if (a.construction_cost_usd_m === null && b.construction_cost_usd_m === null) return a.rank - b.rank;
        if (a.construction_cost_usd_m === null) return 1;
        if (b.construction_cost_usd_m === null) return -1;
        return b.construction_cost_usd_m - a.construction_cost_usd_m || a.rank - b.rank;
      }
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.rank - b.rank;
    });
  }, [query, regionId, sportId, roofId, surfaceId, eraId, colossusOnly, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.stadiums} Venues</p>
        <h1>All World Stadiums</h1>
        <p className="hero-lead">
          Filter all {dataset.counts.stadiums} profiled football cathedrals, 100,000+ college bowls, cricket ovals, historic ballparks, rugby
          fortresses, and retractable-roof arenas by region, sport, roof enclosure, turf surface, or opening era—then
          toggle seamlessly between visual cards and a sortable responsive comparison table.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter world stadiums">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search stadiums
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search stadium, city, country, or home team..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort results
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Atlas Rank</option>
            <option value="capacity">Sort: Largest Capacity</option>
            <option value="record">Sort: Record Attendance</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="newest">Sort: Newest First</option>
            <option value="cost">Sort: Highest Est. Cost</option>
            <option value="name">Sort: A–Z Name</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by region"
            className="select-input"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
          >
            <option value="all">All Regions (7)</option>
            {dataset.regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by primary sport"
            className="select-input"
            value={sportId}
            onChange={(e) => setSportId(e.target.value)}
          >
            <option value="all">All Sports (6)</option>
            {dataset.sports.map((sp) => (
              <option key={sp.id} value={sp.id}>
                {sp.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by roof type"
            className="select-input"
            value={roofId}
            onChange={(e) => setRoofId(e.target.value)}
          >
            <option value="all">All Roofs (4)</option>
            {dataset.roofTypes.map((rf) => (
              <option key={rf.id} value={rf.id}>
                {rf.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by playing surface"
            className="select-input"
            value={surfaceId}
            onChange={(e) => setSurfaceId(e.target.value)}
          >
            <option value="all">All Surfaces (4)</option>
            {dataset.surfaces.map((sf) => (
              <option key={sf.id} value={sf.id}>
                {sf.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by era"
            className="select-input"
            value={eraId}
            onChange={(e) => setEraId(e.target.value)}
          >
            <option value="all">All Eras (5)</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <label className="checkbox-label" htmlFor={`${uid}-colossus`}>
            <input
              id={`${uid}-colossus`}
              type="checkbox"
              checked={colossusOnly}
              onChange={(e) => setColossusOnly(e.target.checked)}
            />
            <span>100,000+ bowls only</span>
          </label>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.stadiums} stadiums.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="stadium-grid" aria-label="Filtered stadiums grid">
          {filtered.map((s) => (
            <StadiumCard key={s.id} stadium={s} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered directory showing ${filtered.length} world stadiums`}
          headers={['Stadium', 'Country', 'Sport', 'Roof', 'Surface', 'Capacity', 'Opened', 'Cost']}
          rows={filtered.map((s) => ({
            key: s.id,
            header: <Link to={`/stadiums/${s.id}/`}>{s.name}</Link>,
            numericIndices: [5, 6, 7],
            cells: [
              <Link key="country" to={`/countries/${s.country_id}/`}>{s.country_name}</Link>,
              sportsMap.get(s.primary_sport_id)?.name ?? s.primary_sport_id,
              roofTypesMap.get(s.roof_type_id)?.name ?? s.roof_type_id,
              surfacesMap.get(s.surface_id)?.name ?? s.surface_id,
              <span key="cap" className="mono">{formatNumber(s.capacity)}</span>,
              <span key="yr" className="mono">{s.opened_year}</span>,
              <span key="cost" className="mono">{formatCost(s.construction_cost_usd_m)}</span>,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <h2>Navigating Global Stadium Architecture</h2>
        <p>
          Every stadium in this directory links structured geographic, engineering, and attendance records compiled from
          our normalized SQLite database. Filter by roof enclosure to isolate motorized retractable roofs and permanent
          domes, filter by playing surface to compare stitched hybrid football pitches against classic baseball dirt and
          grass diamonds, or sort by record attendance to uncover mid-century standing-terrace crowds that topped
          130,000 spectators.
        </p>
        <p>
          Want to benchmark two iconic venues directly? Launch the <Link to="/compare/">Stadium Comparer</Link> for
          side-by-side capacity, record-crowd, and investment charts, or explore our eight curated{' '}
          <Link to="/lists/">Top 10 Stadium Lists</Link> covering every major category from 100,000+ American bowls to
          Olympic and World Cup finals arenas. Browse eras directly including{' '}
          {dataset.eras.map((e, idx) => (
            <span key={e.id}>
              {idx > 0 ? ', ' : ''}
              <Link to={`/eras/${e.id}/`}>{erasMap.get(e.id)?.name}</Link>
            </span>
          ))}
          .
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
