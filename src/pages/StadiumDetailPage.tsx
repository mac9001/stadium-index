import { Link, useParams } from 'react-router-dom';
import { Ballpark3D } from '../components/Ballpark3D';
import { CapacityVisualizer } from '../components/CapacityVisualizer';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { StadiumMap } from '../components/StadiumMap';
import {
  dataset,
  erasMap,
  formatCoords,
  formatCost,
  formatNumber,
  formatOptionalNumber,
  formatYearSpan,
  getCapacityTierSlug,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getStadiumStandings,
  regionsMap,
  roofTypesMap,
  sportsMap,
  stadiumsMap,
  surfacesMap,
} from '../data/db';
import { buildStadiumEditorial, buildStadiumFaqs } from '../data/prose';
import { getStadiumMedia } from '../lib/media';

export function StadiumDetailPage() {
  const { id } = useParams();
  const stadium = id ? stadiumsMap.get(id) : undefined;

  if (!stadium) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Stadium Not Found</h1>
          <p className="muted">We could not locate a stadium matching “{id}” in the atlas.</p>
          <Link to="/stadiums/" className="btn-primary">
            Return to All Stadiums
          </Link>
        </div>
      </div>
    );
  }

  const region = regionsMap.get(stadium.region_id);
  const sport = sportsMap.get(stadium.primary_sport_id);
  const roof = roofTypesMap.get(stadium.roof_type_id);
  const surface = surfacesMap.get(stadium.surface_id);
  const era = erasMap.get(stadium.era_id);
  const standings = getStadiumStandings(stadium);
  const editorial = buildStadiumEditorial(stadium);
  const faqs = buildStadiumFaqs(stadium);
  const media = getStadiumMedia(stadium.id);

  const regionalPeers = dataset.stadiums.filter((s) => s.region_id === stadium.region_id);
  const sportPeers = dataset.stadiums
    .filter((s) => s.primary_sport_id === stadium.primary_sport_id && s.id !== stadium.id)
    .sort((a, b) => Math.abs(a.capacity - stadium.capacity) - Math.abs(b.capacity - stadium.capacity))
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Stadium Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/regions/${stadium.region_id}/`}>{region?.name ?? stadium.region_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/countries/${stadium.country_id}/`}>{stadium.country_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{stadium.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{stadium.capacity_rank} Capacity</span>
          {media ? (
            <img
              src={media.image640}
              alt={`${stadium.name} exterior and stadium bowl`}
              width={180}
              height={110}
              loading="eager"
              decoding="async"
            />
          ) : (
            <svg viewBox="0 0 80 64" width="84" height="68" aria-hidden="true">
              <ellipse cx="40" cy="36" rx="34" ry="22" fill="#0f1a15" stroke="#34d399" strokeWidth="2.2" />
              <ellipse cx="40" cy="36" rx="23" ry="13.5" fill="#0b3b2c" stroke="#10b981" strokeWidth="1.6" />
              <line x1="40" y1="22.5" x2="40" y2="49.5" stroke="#d1fae5" strokeWidth="1.3" opacity="0.8" />
              <circle cx="40" cy="36" r="4.5" fill="none" stroke="#d1fae5" strokeWidth="1.3" opacity="0.8" />
              <path d="M13 18L20 9M67 18L60 9" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="20" cy="9" r="3" fill="#fbbf24" />
              <circle cx="60" cy="9" r="3" fill="#fbbf24" />
            </svg>
          )}
          <span className={`tier-pill tier-${getCapacityTierSlug(stadium.capacity_tier)}`}>
            {stadium.capacity_tier} &middot; {formatNumber(stadium.capacity)}
          </span>
          {(stadium.roof_type_id === 'retractable-roof' || stadium.roof_type_id === 'fixed-dome') && (
            <span className="pill-tag gold-pill">{roof?.name}</span>
          )}
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {stadium.city}, {stadium.country_name}
          </p>
          <h1>{stadium.name}</h1>
          <div className="detail-pills">
            <Link to={`/sports/${stadium.primary_sport_id}/`} className="pill-tag link-pill">
              {sport?.name ?? stadium.primary_sport_id}
            </Link>
            <Link to={`/roof-types/${stadium.roof_type_id}/`} className="pill-tag link-pill">
              {roof?.name ?? stadium.roof_type_id}
            </Link>
            <Link to={`/surfaces/${stadium.surface_id}/`} className="pill-tag link-pill">
              {surface?.name ?? stadium.surface_id}
            </Link>
            <Link to={`/eras/${stadium.era_id}/`} className="pill-tag link-pill">
              {era?.name ?? stadium.era_id}
            </Link>
            <Link to={`/regions/${stadium.region_id}/`} className="pill-tag link-pill">
              {region?.name ?? stadium.region_name}
            </Link>
          </div>
          <p className="detail-lead">{stadium.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Permanent Capacity</dt>
              <dd className="mono emerald-text">{formatNumber(stadium.capacity)} seats</dd>
            </div>
            <div>
              <dt>Record Attendance</dt>
              <dd className="mono gold-text">{formatOptionalNumber(stadium.record_attendance)}</dd>
            </div>
            <div>
              <dt>Opened / Renovated</dt>
              <dd>{formatYearSpan(stadium.opened_year, stadium.renovated_year)}</dd>
            </div>
            <div>
              <dt>Est. Construction Cost</dt>
              <dd className="mono">{formatCost(stadium.construction_cost_usd_m)}</dd>
            </div>
            <div>
              <dt>Home Tenants</dt>
              <dd>{stadium.home_tenants}</dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">
                {formatCoords(stadium.lat, stadium.lon)} &middot;{' '}
                <a
                  href={`https://en.wikipedia.org/wiki/${stadium.wikipedia_slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &#8599;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <Ballpark3D page={stadium.id} name={stadium.name} />

      <section className="standings-grid" aria-label="Global stadium rankings">
        <Link to="/lists/largest-capacity/" className="standing-tile">
          <span>Capacity Rank</span>
          <strong>#{standings.capacityRank}</strong>
          <small>of {dataset.counts.stadiums} stadiums</small>
        </Link>
        <Link to="/lists/record-attendance/" className="standing-tile">
          <span>Record Crowd Rank</span>
          <strong>{standings.recordRank !== null ? `#${standings.recordRank}` : '—'}</strong>
          <small>
            {stadium.record_attendance !== null ? `${formatNumber(stadium.record_attendance)} peak` : 'not published'}
          </small>
        </Link>
        <Link to="/lists/oldest-historic/" className="standing-tile">
          <span>Heritage Rank</span>
          <strong>#{standings.ageRank}</strong>
          <small>opened {stadium.opened_year}</small>
        </Link>
        <Link to="/compare/" className="standing-tile">
          <span>Investment Rank</span>
          <strong>{standings.costRank !== null ? `#${standings.costRank}` : '—'}</strong>
          <small>
            {stadium.construction_cost_usd_m !== null
              ? `${formatCost(stadium.construction_cost_usd_m)} benchmark`
              : 'scope varies'}
          </small>
        </Link>
        <Link to={`/regions/${stadium.region_id}/`} className="standing-tile">
          <span>Regional Rank</span>
          <strong>
            #{standings.regionRank}/{standings.regionTotal}
          </strong>
          <small>{region?.name}</small>
        </Link>
        <Link to={`/sports/${stadium.primary_sport_id}/`} className="standing-tile">
          <span>Sport Rank</span>
          <strong>
            #{standings.sportRank}/{standings.sportTotal}
          </strong>
          <small>{sport?.name}</small>
        </Link>
      </section>

      <CapacityVisualizer stadium={stadium} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Geographic Position</p>
            <h2>Location &amp; Regional Peers</h2>
          </div>
          <Link to="/compare/">Compare with another stadium &rarr;</Link>
        </div>
        <StadiumMap stadiums={regionalPeers} focusStadium={stadium} defaultZoom showLocalityStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Architectural &amp; Sporting Dossier</p>
        <h2>Design, Engineering &amp; Matchday Heritage</h2>
        <p>{stadium.architecture_note}</p>
        <p>{stadium.history_note}</p>
        <p>{editorial.scaleAnalysis}</p>

        <h3>{editorial.labels.sport} Bowl Geometry &amp; Sightlines</h3>
        <p>{editorial.sportGuide.geometry}</p>
        <p>{editorial.sportGuide.sightlines}</p>

        <h3>Roof Enclosure ({editorial.labels.roof}) &amp; Turf ({editorial.labels.surface})</h3>
        <p>{editorial.roofGuide}</p>
        <p>{editorial.surfaceGuide}</p>

        <h3>{editorial.labels.era} Context &amp; Regional Culture ({editorial.labels.region})</h3>
        <p>{editorial.eraGuide}</p>
        <p>{editorial.regionGuide.overview}</p>
        <p>{editorial.regionGuide.matchday}</p>
      </article>

      {sportPeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Comparable Peers</p>
              <h2>Similar-Scale {sport?.name ?? stadium.primary_sport_id} Stadiums</h2>
            </div>
            <Link to={`/sports/${stadium.primary_sport_id}/`}>View all in sport &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Capacity-matched peer comparison for ${stadium.name} within ${sport?.name ?? stadium.primary_sport_id}`}
            headers={['Stadium', 'Country', 'Capacity', 'Record', 'Roof', 'Surface', 'Opened']}
            rows={sportPeers.map((p) => ({
              key: p.id,
              header: <Link to={`/stadiums/${p.id}/`}>{p.name}</Link>,
              numericIndices: [2, 3, 6],
              cells: [
                <Link key="country" to={`/countries/${p.country_id}/`}>{p.country_name}</Link>,
                <span key="cap" className="mono">{formatNumber(p.capacity)}</span>,
                <span key="rec" className="mono">{formatOptionalNumber(p.record_attendance)}</span>,
                roofTypesMap.get(p.roof_type_id)?.name ?? p.roof_type_id,
                surfacesMap.get(p.surface_id)?.name ?? p.surface_id,
                <span key="yr" className="mono">{p.opened_year}</span>,
              ],
            }))}
          />
        </section>
      )}

      {stadium.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Landmarks &amp; Institutions Across mainindex.fun</h2>
          <div className="cross-grid">
            {stadium.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &#8599;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${stadium.name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
