import { Link } from 'react-router-dom';
import {
  formatCost,
  formatNumber,
  getCapacityTierSlug,
  roofTypesMap,
  sportsMap,
} from '../data/db';
import type { Stadium } from '../types';

interface Props {
  stadium: Stadium;
  showMetricBadge?: string;
}

export function StadiumCard({ stadium, showMetricBadge }: Props) {
  const sport = sportsMap.get(stadium.primary_sport_id);
  const roof = roofTypesMap.get(stadium.roof_type_id);
  const tierClass = `tier-pill tier-${getCapacityTierSlug(stadium.capacity_tier)}`;

  return (
    <Link to={`/stadiums/${stadium.id}/`} className="stadium-card">
      <div className="card-top">
        <span className="rank-badge">#{stadium.rank}</span>
        <span className={tierClass}>{showMetricBadge ?? stadium.capacity_tier}</span>
      </div>
      <div className="card-body">
        <h3 className="card-title">{stadium.name}</h3>
        <p className="card-location">
          {stadium.city} &middot; {stadium.country_name}
        </p>
        <p className="card-subtitle">
          {sport?.name ?? stadium.primary_sport_id} &middot; {roof?.name ?? stadium.roof_type_id}
        </p>
      </div>
      <dl className="card-metrics">
        <div>
          <dt>Capacity</dt>
          <dd>{formatNumber(stadium.capacity)}</dd>
        </div>
        <div>
          <dt>Opened</dt>
          <dd>{stadium.opened_year}</dd>
        </div>
        <div>
          <dt>Est. Cost</dt>
          <dd>{formatCost(stadium.construction_cost_usd_m)}</dd>
        </div>
      </dl>
    </Link>
  );
}
