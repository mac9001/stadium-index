import { Link } from 'react-router-dom';
import { getBallparkCard } from '../data/ballparks';
import { formatNumber } from '../data/db';
import { getBallparkPicture } from '../lib/ballpark3d';

export function BallparkCard({ id }: { id: string }) {
  const park = getBallparkCard(id);
  const picture = park.view && getBallparkPicture(park.view.folder);

  return (
    <Link to={park.href} className="stadium-card park-card">
      {picture && (
        <img src={picture.small} alt="" width={640} height={360} loading="lazy" decoding="async" />
      )}
      <div className="card-body">
        <h3 className="card-title">{park.name}</h3>
        <p className="card-location">{park.place}</p>
        <p className="card-subtitle">{park.home}</p>
      </div>
      <dl className="card-metrics">
        <div>
          <dt>Capacity</dt>
          <dd>{formatNumber(park.capacity)}</dd>
        </div>
        <div>
          <dt>Opened</dt>
          <dd>{park.opened}</dd>
        </div>
      </dl>
    </Link>
  );
}
