import { Link } from 'react-router-dom';
import { BallparkCard } from '../components/BallparkCard';
import { ballparks3dMap, smallBallparksMap } from '../data/ballparks';
import { dataset } from '../data/db';

export function BallparksPage() {
  const large = dataset.stadiums
    .filter((s) => ballparks3dMap.has(s.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  const small = [...smallBallparksMap.values()].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Ballparks in 3D</p>
        <h1>Walk Around a Ballpark</h1>
        <p className="hero-lead">
          {dataset.ballparks3d.length} baseball parks as 3D models. Turn them, zoom down to the field, switch on the
          lights for a night game, and pick a section on the seating chart to see the view from there.
        </p>
        <div className="hero-actions">
          <Link to="/ballparks/white-sox/" className="btn-primary">
            The White Sox organization
          </Link>
          <Link to="/ballparks/chicago/" className="btn-secondary">
            Ballparks around Chicago
          </Link>
        </div>
      </section>

      <section className="section-block">
        <h2>Major League Ballparks</h2>
        <div className="park-grid">
          {large.map((s) => (
            <BallparkCard key={s.id} id={s.id} />
          ))}
        </div>
      </section>

      <section className="section-block">
        <h2>Minor League &amp; Independent Ballparks</h2>
        <p className="muted">
          These parks are too small for the capacity ranking of {dataset.counts.stadiums} world stadiums, so they have
          their own list.
        </p>
        <div className="park-grid">
          {small.map((b) => (
            <BallparkCard key={b.id} id={b.id} />
          ))}
        </div>
      </section>

      <p className="muted">
        The models are our own illustrations, built from open map data and public measurements. They are not official and
        leave out logos and advertising. Building outlines &copy; OpenStreetMap contributors.
      </p>
    </div>
  );
}
