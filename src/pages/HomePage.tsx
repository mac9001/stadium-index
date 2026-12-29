import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { StadiumCard } from '../components/StadiumCard';
import { StadiumMap } from '../components/StadiumMap';
import { dataset, formatNumber, formatOptionalNumber, getGlobalAverages, LIST_DEFS } from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.stadiums.slice(0, 9);
  const globalAvg = getGlobalAverages();
  const largest = [...dataset.stadiums]
    .sort((a, b) => b.capacity - a.capacity || a.rank - b.rank)
    .slice(0, 5);
  const recordCrowds = dataset.stadiums
    .filter((s) => s.record_attendance !== null)
    .sort((a, b) => (b.record_attendance ?? 0) - (a.record_attendance ?? 0) || a.rank - b.rank)
    .slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Global Sports Architecture Atlas &middot; {dataset.counts.stadiums} Venues</p>
        <h1>Stadium Index</h1>
        <p className="hero-lead">
          Explore {dataset.counts.stadiums} iconic world stadiums across {dataset.counts.countries} countries and seven geographic regions—from
          India’s 132,000-seat cricket coliseum and 100,000+ collegiate football bowls to Europe’s floodlit football
          cathedrals, all 30 Major League Baseball ballparks, and multibillion-dollar retractable domes. Every dossier pairs Natural Earth vector maps with a
          true-scale Capacity Visualizer and interactive Crowd Egress Estimator.
        </p>
        <div className="hero-actions">
          <Link to="/stadiums/" className="btn-primary">
            Browse All {dataset.counts.stadiums} Stadiums
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Two Stadiums
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Stadiums</dt>
            <dd>{dataset.counts.stadiums}</dd>
          </div>
          <div>
            <dt>Countries</dt>
            <dd>{dataset.counts.countries}</dd>
          </div>
          <div>
            <dt>Combined Seats</dt>
            <dd>{(dataset.counts.totalSeats / 1_000_000).toFixed(2)}M</dd>
          </div>
          <div>
            <dt>Avg Capacity</dt>
            <dd>{formatNumber(globalAvg.capacity)}</dd>
          </div>
          <div>
            <dt>100k+ Bowls</dt>
            <dd>{globalAvg.colossusCount}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive World Map</p>
            <h2>Global Distribution of Iconic Stadiums</h2>
          </div>
          <p className="muted">
            Markers scale with permanent seating capacity. Gold markers spotlight 100,000+ colossus bowls.
          </p>
        </div>
        <StadiumMap stadiums={dataset.stadiums} height={440} defaultZoom={false} />
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured Venues</p>
            <h2>World’s Largest &amp; Most Iconic Bowls</h2>
          </div>
          <Link to="/stadiums/">View full directory &rarr;</Link>
        </div>
        <div className="stadium-grid">
          {featured.map((s) => (
            <StadiumCard key={s.id} stadium={s} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Seating Scale</p>
          <h2>Largest Stadiums by Capacity</h2>
          <ol className="rank-list">
            {largest.map((s) => (
              <li key={s.id}>
                <Link to={`/stadiums/${s.id}/`}>{s.name}</Link>
                <span className="mono emerald-text">{formatNumber(s.capacity)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/largest-capacity/">Open full Top 10 Capacity list &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">All-Time Crowds</p>
          <h2>Record-Breaking Attendances</h2>
          <ol className="rank-list">
            {recordCrowds.map((s) => (
              <li key={s.id}>
                <Link to={`/stadiums/${s.id}/`}>{s.name}</Link>
                <span className="mono gold-text">{formatOptionalNumber(s.record_attendance)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/record-attendance/">Open full Record Attendance list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Stadium Collections</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Seven World Regions</h2>
        <div className="taxonomy-grid">
          {dataset.regions.map((r) => {
            const count = dataset.stadiums.filter((s) => s.region_id === r.id).length;
            return (
              <Link key={r.id} to={`/regions/${r.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} stadiums</span>
                <h3>{r.name}</h3>
                <p className="muted">{r.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Discipline</p>
        <h2>Six Primary Stadium Sports</h2>
        <div className="taxonomy-grid">
          {dataset.sports.map((sp) => {
            const count = dataset.stadiums.filter((s) => s.primary_sport_id === sp.id).length;
            return (
              <Link key={sp.id} to={`/sports/${sp.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} stadiums</span>
                <h3>{sp.name}</h3>
                <p className="muted">{sp.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Enclosure &amp; Turf</p>
          <h2>Browse By Roof &amp; Playing Surface</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.roofTypes.map((rf) => {
              const count = dataset.stadiums.filter((s) => s.roof_type_id === rf.id).length;
              return (
                <Link key={rf.id} to={`/roof-types/${rf.id}/`} className="pill-tag link-pill">
                  {rf.name} ({count})
                </Link>
              );
            })}
            {dataset.surfaces.map((sf) => {
              const count = dataset.stadiums.filter((s) => s.surface_id === sf.id).length;
              return (
                <Link key={sf.id} to={`/surfaces/${sf.id}/`} className="pill-tag link-pill">
                  {sf.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Architectural Timeline</p>
          <h2>Browse By Opening Era</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.eras.map((e) => {
              const count = dataset.stadiums.filter((s) => s.era_id === e.id).length;
              return (
                <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                  {e.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Reference Methodology</p>
        <h2>How Modern Stadium Architecture Shapes Sport &amp; Cities</h2>
        <p>
          Every iconic stadium solves a distinct architectural and civic equation—balancing turf dimensions, sightline
          rake angles, climate protection, acoustic reverberation, and rapid post-match egress for tens of thousands of
          spectators. A 170-meter Australian cricket oval like the Melbourne Cricket Ground obeys completely different
          geometry than a tight four-sided European football cauldron like Anfield or Signal Iduna Park, while a
          translucent ETFE mega-canopy like SoFi Stadium or retractable iris roof like Mercedes-Benz Stadium transforms
          an arena into a year-round climate-controlled landmark.
        </p>
        <p>
          Stadium Index compiles this global architectural record inside a single normalized SQLite database covering{' '}
          {dataset.counts.stadiums} landmark stadiums across {dataset.counts.countries} nations—representing over{' '}
          {formatNumber(dataset.counts.totalSeats)} permanent seats. Each profile pairs exact coordinates, permanent
          seating capacity, all-time record crowd, opening and renovation milestones, roof and turf taxonomy, and an
          interactive Capacity Visualizer with live Crowd Fill &amp; Egress simulation.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
