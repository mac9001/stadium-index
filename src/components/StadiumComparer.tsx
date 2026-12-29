import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  erasMap,
  formatCost,
  formatNumber,
  formatOptionalNumber,
  formatYearSpan,
  getCapacityTierSlug,
  roofTypesMap,
  sportsMap,
  stadiumsMap,
  surfacesMap,
} from '../data/db';

interface Props {
  initialLeftId?: string;
  initialRightId?: string;
}

export function StadiumComparer({
  initialLeftId = 'wembley-stadium',
  initialRightId = 'camp-nou',
}: Props) {
  const uid = useId();
  const [leftId, setLeftId] = useState(stadiumsMap.has(initialLeftId) ? initialLeftId : dataset.stadiums[0].id);
  const [rightId, setRightId] = useState(stadiumsMap.has(initialRightId) ? initialRightId : dataset.stadiums[1].id);

  const left = stadiumsMap.get(leftId) ?? dataset.stadiums[0];
  const right = stadiumsMap.get(rightId) ?? dataset.stadiums[1];

  const sorted = [...dataset.stadiums].sort((a, b) => a.name.localeCompare(b.name));
  const maxCrowd = Math.max(
    left.capacity,
    right.capacity,
    left.record_attendance ?? 0,
    right.record_attendance ?? 0,
    50000
  );
  const maxCost = Math.max(left.construction_cost_usd_m ?? 0, right.construction_cost_usd_m ?? 0, 100);

  const presets = [
    ['wembley-stadium', 'camp-nou', 'Wembley vs. Camp Nou'],
    ['camp-nou', 'santiago-bernabeu', 'El Clásico: Camp Nou vs. Bernabéu'],
    ['narendra-modi-stadium', 'michigan-stadium', 'Narendra Modi vs. Big House'],
    ['sofi-stadium', 'att-stadium', 'SoFi vs. AT&T Stadium'],
    ['maracana', 'estadio-azteca', 'Maracanã vs. Azteca'],
    ['fenway-park', 'wrigley-field', 'Fenway vs. Wrigley'],
  ];

  const metricBars = [
    {
      key: 'capacity',
      label: 'Permanent Capacity',
      lLabel: formatNumber(left.capacity),
      rLabel: formatNumber(right.capacity),
      lVal: left.capacity,
      rVal: right.capacity,
      max: Math.max(left.capacity, right.capacity, 1),
    },
    {
      key: 'record',
      label: 'Record Attendance',
      lLabel: formatOptionalNumber(left.record_attendance),
      rLabel: formatOptionalNumber(right.record_attendance),
      lVal: left.record_attendance ?? 0,
      rVal: right.record_attendance ?? 0,
      max: Math.max(left.record_attendance ?? 0, right.record_attendance ?? 0, 1),
    },
    {
      key: 'cost',
      label: 'Est. Investment',
      lLabel: formatCost(left.construction_cost_usd_m),
      rLabel: formatCost(right.construction_cost_usd_m),
      lVal: left.construction_cost_usd_m ?? 0,
      rVal: right.construction_cost_usd_m ?? 0,
      max: maxCost,
    },
  ];

  return (
    <div className="comparer-card">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Side-by-Side Venue Matchup</p>
          <h2>Stadium Comparer</h2>
          <p className="muted">
            Select any two stadiums worldwide to compare permanent capacity, all-time record crowds, opening age, roof &amp;
            turf architecture, and construction scale.
          </p>
        </div>
        <div className="pill-rail" aria-label="Comparison presets">
          {presets.map(([a, b, label]) => (
            <button
              key={label}
              type="button"
              className={`filter-pill ${leftId === a && rightId === b ? 'active' : ''}`}
              onClick={() => {
                setLeftId(a);
                setRightId(b);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="comparer-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-left`}>Stadium A</label>
          <select
            id={`${uid}-left`}
            className="select-input"
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
          >
            {sorted.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.country_name})
              </option>
            ))}
          </select>
        </div>
        <div className="picker-field">
          <label htmlFor={`${uid}-right`}>Stadium B</label>
          <select
            id={`${uid}-right`}
            className="select-input"
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
          >
            {sorted.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.country_name})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparer-summary-grid">
        <article className="cmp-entity cmp-a">
          <div className="card-top">
            <span className="rank-badge">#{left.capacity_rank} Capacity</span>
            <span className={`tier-pill tier-${getCapacityTierSlug(left.capacity_tier)}`}>{left.capacity_tier}</span>
          </div>
          <h3>
            <Link to={`/stadiums/${left.id}/`}>{left.name}</Link>
          </h3>
          <p className="muted">
            {left.city}, {left.country_name}
          </p>
          <p className="cmp-big-score mono">{formatNumber(left.capacity)}</p>
          <dl className="cmp-specs">
            <div><dt>Sport</dt><dd>{sportsMap.get(left.primary_sport_id)?.name}</dd></div>
            <div><dt>Record Crowd</dt><dd className="mono">{formatOptionalNumber(left.record_attendance)}</dd></div>
            <div><dt>Opened</dt><dd>{formatYearSpan(left.opened_year, left.renovated_year)}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(left.era_id)?.name}</dd></div>
            <div><dt>Roof</dt><dd>{roofTypesMap.get(left.roof_type_id)?.name}</dd></div>
            <div><dt>Surface</dt><dd>{surfacesMap.get(left.surface_id)?.name}</dd></div>
            <div><dt>Est. Cost</dt><dd className="mono">{formatCost(left.construction_cost_usd_m)}</dd></div>
            <div><dt>Tenants</dt><dd>{left.home_tenants}</dd></div>
          </dl>
        </article>

        <article className="cmp-entity cmp-b">
          <div className="card-top">
            <span className="rank-badge rank-gold">#{right.capacity_rank} Capacity</span>
            <span className={`tier-pill tier-${getCapacityTierSlug(right.capacity_tier)}`}>{right.capacity_tier}</span>
          </div>
          <h3>
            <Link to={`/stadiums/${right.id}/`}>{right.name}</Link>
          </h3>
          <p className="muted">
            {right.city}, {right.country_name}
          </p>
          <p className="cmp-big-score mono gold-text">{formatNumber(right.capacity)}</p>
          <dl className="cmp-specs">
            <div><dt>Sport</dt><dd>{sportsMap.get(right.primary_sport_id)?.name}</dd></div>
            <div><dt>Record Crowd</dt><dd className="mono">{formatOptionalNumber(right.record_attendance)}</dd></div>
            <div><dt>Opened</dt><dd>{formatYearSpan(right.opened_year, right.renovated_year)}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(right.era_id)?.name}</dd></div>
            <div><dt>Roof</dt><dd>{roofTypesMap.get(right.roof_type_id)?.name}</dd></div>
            <div><dt>Surface</dt><dd>{surfacesMap.get(right.surface_id)?.name}</dd></div>
            <div><dt>Est. Cost</dt><dd className="mono">{formatCost(right.construction_cost_usd_m)}</dd></div>
            <div><dt>Tenants</dt><dd>{right.home_tenants}</dd></div>
          </dl>
        </article>
      </div>

      <section className="cmp-axes" aria-label="Direct numeric metric bars">
        <h3>Key Scale Metrics</h3>
        {metricBars.map((m) => (
          <div key={m.key} className="cmp-axis-row">
            <div className="cmp-axis-meta">
              <span className="mono emerald-text">{m.lLabel}</span>
              <strong>{m.label}</strong>
              <span className="mono gold-text">{m.rLabel}</span>
            </div>
            <div className="cmp-axis-bars">
              <progress className="metric-progress" max={m.max} value={m.lVal}>
                {left.name}: {m.lLabel}
              </progress>
              <progress className="metric-progress progress-gold" max={m.max} value={m.rVal}>
                {right.name}: {m.rLabel}
              </progress>
            </div>
          </div>
        ))}
      </section>

      <section className="cmp-chart-box" aria-label="True-scale capacity and record crowd chart">
        <h3>True-Scale Capacity vs. All-Time Record Crowd</h3>
        <svg
          viewBox="0 0 660 230"
          className="comparer-svg"
          role="img"
          aria-label={`Bar chart comparing capacity and record attendance of ${left.name} and ${right.name}`}
        >
          <line x1="68" y1="186" x2="630" y2="186" stroke="rgba(148,179,165,0.32)" strokeWidth="1" />
          <line x1="68" y1="106" x2="630" y2="106" stroke="rgba(148,179,165,0.14)" strokeDasharray="4 4" />
          <line x1="68" y1="26" x2="630" y2="26" stroke="rgba(148,179,165,0.14)" strokeDasharray="4 4" />
          <text x="60" y="190" textAnchor="end" className="cmp-axis">0</text>
          <text x="60" y="110" textAnchor="end" className="cmp-axis">{Math.round(maxCrowd / 2000)}k</text>
          <text x="60" y="30" textAnchor="end" className="cmp-axis">{Math.round(maxCrowd / 1000)}k</text>

          {(() => {
            const hLC = Math.max(10, (left.capacity / maxCrowd) * 160);
            const hLR = left.record_attendance !== null ? Math.max(10, (left.record_attendance / maxCrowd) * 160) : 6;
            const hRC = Math.max(10, (right.capacity / maxCrowd) * 160);
            const hRR = right.record_attendance !== null ? Math.max(10, (right.record_attendance / maxCrowd) * 160) : 6;
            return (
              <>
                <rect x="128" y={186 - hLC} width="72" height={hLC} rx="4" fill="#10b981" stroke="#34d399" strokeWidth="1.4" />
                <text x="164" y={178 - hLC} textAnchor="middle" className="cmp-val">{Math.round(left.capacity / 1000)}k</text>
                <rect x="210" y={186 - hLR} width="72" height={hLR} rx="4" fill="rgba(16,185,129,0.3)" stroke="#34d399" strokeWidth="1.2" strokeDasharray="3 2" />
                <text x="246" y={178 - hLR} textAnchor="middle" className="cmp-val">{left.record_attendance !== null ? `${Math.round(left.record_attendance / 1000)}k` : '—'}</text>
                <text x="205" y="208" textAnchor="middle" className="cmp-label">{left.name.slice(0, 24)} (Seats / Record)</text>

                <rect x="394" y={186 - hRC} width="72" height={hRC} rx="4" fill="#d97706" stroke="#fbbf24" strokeWidth="1.4" />
                <text x="430" y={178 - hRC} textAnchor="middle" className="cmp-val">{Math.round(right.capacity / 1000)}k</text>
                <rect x="476" y={186 - hRR} width="72" height={hRR} rx="4" fill="rgba(245,158,11,0.28)" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
                <text x="512" y={178 - hRR} textAnchor="middle" className="cmp-val">{right.record_attendance !== null ? `${Math.round(right.record_attendance / 1000)}k` : '—'}</text>
                <text x="471" y="208" textAnchor="middle" className="cmp-label">{right.name.slice(0, 24)} (Seats / Record)</text>
              </>
            );
          })()}
        </svg>
      </section>
    </div>
  );
}
