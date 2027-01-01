import { Link } from 'react-router-dom';
import { Ballpark3D } from '../components/Ballpark3D';
import { BallparkCard } from '../components/BallparkCard';
import { SourceList } from '../components/SourceList';
import {
  CHICAGO_BALLPARKS,
  getBallparkCard,
  smallBallparksMap,
  WHITE_SOX_SOURCES,
  WHITE_SOX_SYSTEM,
} from '../data/ballparks';
import { formatNumber, stadiumsMap } from '../data/db';
import { getBallparkPicture } from '../lib/ballpark3d';

export function WhiteSoxPage() {
  const [top, ...levels] = WHITE_SOX_SYSTEM;
  const rate = stadiumsMap.get('rate-field')!;

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Stadium Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/ballparks/">Ballparks in 3D</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">White Sox organization</span>
      </nav>

      <section className="hero-card">
        <p className="eyebrow">One organization, seven teams</p>
        <h1>White Sox Ballparks</h1>
        <p className="hero-lead">
          A White Sox player can start in Boca Chica or the Arizona desert and pass through four ballparks in the South
          before reaching Chicago. Here are all of them, from the top down.
        </p>
        <p className="muted">
          This is an independent reference page. Stadium Index is not connected with the Chicago White Sox, their
          affiliates, Major League Baseball or Minor League Baseball.
        </p>
      </section>

      <Ballpark3D page="rate-field" name="Rate Field" />

      <section className="section-block">
        <p className="eyebrow">{top.level}</p>
        <h2>
          <Link to="/stadiums/rate-field/">Rate Field, Chicago</Link>
        </h2>
        <p>{top.text}</p>
        <dl className="spec-grid">
          <div>
            <dt>Team</dt>
            <dd>{top.team}</dd>
          </div>
          <div>
            <dt>Capacity</dt>
            <dd className="mono">{formatNumber(rate.capacity)}</dd>
          </div>
          <div>
            <dt>Opened</dt>
            <dd className="mono">{rate.opened_year}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <h2>The Way Up, Level by Level</h2>
        <ol className="org-list">
          {levels.map((step) => {
            const park = step.park ? smallBallparksMap.get(step.park) : undefined;
            const view = step.park ? getBallparkCard(step.park).view : undefined;
            return (
              <li key={step.team} className="org-step">
                {park && view && (
                  <Link to={`/ballparks/${park.id}/`} className="org-picture" tabIndex={-1} aria-hidden="true">
                    <img
                      src={getBallparkPicture(view.folder).small}
                      alt=""
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
                    />
                  </Link>
                )}
                <div className="org-text">
                  <p className="eyebrow">{step.level}</p>
                  <h3>{step.team}</h3>
                  <p className="muted">
                    {step.league}
                    {park && (
                      <>
                        {' '}
                        &middot; {park.name}, {park.city}, {park.state}
                      </>
                    )}
                  </p>
                  <p>{step.text}</p>
                  {park && (
                    <>
                      <dl className="org-facts">
                        <div>
                          <dt>Capacity</dt>
                          <dd>{formatNumber(park.capacity)}</dd>
                        </div>
                        <div>
                          <dt>Opened</dt>
                          <dd>{park.opened_year}</dd>
                        </div>
                        <div>
                          <dt>Left / center / right</dt>
                          <dd>
                            {park.left_ft} / {park.center_ft} / {park.right_ft} ft
                          </dd>
                        </div>
                      </dl>
                      <Link to={`/ballparks/${park.id}/`}>
                        {view ? `See ${park.name} in 3D` : `More about ${park.name}`} &rarr;
                      </Link>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <SourceList urls={WHITE_SOX_SOURCES} />
    </div>
  );
}

export function ChicagoBallparksPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Stadium Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/ballparks/">Ballparks in 3D</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Chicago</span>
      </nav>

      <section className="hero-card">
        <p className="eyebrow">Eight parks, one metro area</p>
        <h1>Ballparks Around Chicago</h1>
        <p className="hero-lead">
          Two major league parks in the city, and six independent league parks in the suburbs, Joliet and Gary. The six
          independent teams play in leagues of their own and do not belong to the Cubs or the White Sox.
        </p>
      </section>

      <div className="park-grid">
        {CHICAGO_BALLPARKS.map((id) => (
          <BallparkCard key={id} id={id} />
        ))}
      </div>

      <p>
        Looking for the teams that do feed the South Side? See the{' '}
        <Link to="/ballparks/white-sox/">White Sox organization</Link>.
      </p>
    </div>
  );
}
