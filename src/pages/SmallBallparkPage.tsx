import { Link, useParams } from 'react-router-dom';
import { Ballpark3D } from '../components/Ballpark3D';
import { SourceList } from '../components/SourceList';
import { CHICAGO_BALLPARKS, smallBallparksMap, WHITE_SOX_SYSTEM } from '../data/ballparks';
import { formatCoords, formatCost, formatNumber } from '../data/db';

export function SmallBallparkPage() {
  const { id } = useParams();
  const park = id ? smallBallparksMap.get(id) : undefined;

  if (!park) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Ballpark Not Found</h1>
          <p className="muted">There is no ballpark called “{id}” on this list.</p>
          <Link to="/ballparks/" className="btn-primary">
            All ballparks
          </Link>
        </div>
      </div>
    );
  }

  const step = WHITE_SOX_SYSTEM.find((s) => s.park === park.id);
  const meters = (ft: number) => Math.round(ft * 0.3048);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Stadium Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/ballparks/">Ballparks in 3D</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{park.name}</span>
      </nav>

      <section className="hero-card">
        <p className="eyebrow">
          {park.city}, {park.state}
        </p>
        <h1>{park.name}</h1>
        <p className="hero-lead">{park.summary}</p>
        <dl className="spec-grid">
          <div>
            <dt>Home Team</dt>
            <dd>{park.team}</dd>
          </div>
          <div>
            <dt>League</dt>
            <dd>
              {park.league} ({park.level === 'Independent' ? 'independent' : park.level})
            </dd>
          </div>
          <div>
            <dt>Capacity</dt>
            <dd>
              <span className="mono">{formatNumber(park.capacity)}</span>
              {park.capacity_note && <small className="muted"> ({park.capacity_note})</small>}
            </dd>
          </div>
          <div>
            <dt>Opened</dt>
            <dd className="mono">{park.opened_year}</dd>
          </div>
          <div>
            <dt>Construction Cost</dt>
            <dd className="mono">{formatCost(park.cost_usd_m)}</dd>
          </div>
          <div>
            <dt>Coordinates</dt>
            <dd className="mono">{formatCoords(park.lat, park.lon)}</dd>
          </div>
        </dl>
      </section>

      <Ballpark3D page={park.id} name={park.name} />

      <article className="editorial-card">
        <h2>The Field</h2>
        <p>
          The foul pole in left field stands {park.left_ft} feet ({meters(park.left_ft)} m) from home plate and the one
          in right field {park.right_ft} feet ({meters(park.right_ft)} m). Center field is {park.center_ft} feet (
          {meters(park.center_ft)} m) away.
        </p>
        <h2>History</h2>
        <p>{park.history_note}</p>
        {step && (
          <p>
            The {park.team} are the {step.level} team of the Chicago White Sox.{' '}
            <Link to="/ballparks/white-sox/">See the whole organization</Link>.
          </p>
        )}
        {CHICAGO_BALLPARKS.includes(park.id) && (
          <p>
            <Link to="/ballparks/chicago/">More ballparks around Chicago</Link>
          </p>
        )}
        <SourceList urls={park.sources} />
      </article>

      <p className="muted">
        Stadium Index is not connected with the team, its league or the owner of the ballpark.
      </p>
    </div>
  );
}
