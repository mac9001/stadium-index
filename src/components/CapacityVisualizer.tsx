import { useId, useState } from 'react';
import { formatNumber, getEquivalentTownLabel } from '../data/db';
import type { Stadium } from '../types';

interface Benchmark {
  id: string;
  label: string;
  capacity: number;
}

const ICONIC_BENCHMARKS: Benchmark[] = [
  { id: 'nba-arena', label: 'NBA Arena', capacity: 20000 },
  { id: 'fenway-park', label: 'Fenway Park', capacity: 37755 },
  { id: 'wembley-stadium', label: 'Wembley Stadium', capacity: 90000 },
  { id: 'melbourne-cricket-ground', label: 'MCG (Melbourne)', capacity: 100024 },
  { id: 'michigan-stadium', label: 'Michigan Stadium', capacity: 107601 },
  { id: 'narendra-modi-stadium', label: 'Narendra Modi', capacity: 132000 },
];

const MAX_BENCHMARK = 132000;

interface Props {
  stadium: Stadium;
}

export function CapacityVisualizer({ stadium }: Props) {
  const uid = useId();
  const [attendancePct, setAttendancePct] = useState(95);
  const [flowRate, setFlowRate] = useState(5000);

  const liveCrowd = Math.round((stadium.capacity * attendancePct) / 100);
  const clearanceExactMin = liveCrowd / flowRate;
  const clearanceMinutes = Math.ceil(clearanceExactMin);
  const equivalentTown = getEquivalentTownLabel(liveCrowd);
  const nbaMultiples = (liveCrowd / 20000).toFixed(1);

  // Merge selected stadium into benchmark bar rows cleanly without duplicating if it IS one of the benchmarks
  const isBenchmark = ICONIC_BENCHMARKS.some((b) => b.id === stadium.id);
  const barRows: Array<{ id: string; label: string; capacity: number; isCurrent: boolean }> = [
    ...ICONIC_BENCHMARKS.map((b) => ({
      ...b,
      isCurrent: b.id === stadium.id,
    })),
    ...(isBenchmark
      ? []
      : [
          {
            id: stadium.id,
            label: stadium.name.length > 20 ? `${stadium.name.slice(0, 19)}…` : stadium.name,
            capacity: stadium.capacity,
            isCurrent: true,
          },
        ]),
  ].sort((a, b) => b.capacity - a.capacity);

  // True-scale concentric bowl radii proportional to sqrt(capacity) so enclosed ellipse area matches seating scale
  const scaleRadius = (cap: number) => Math.sqrt(cap / MAX_BENCHMARK);
  const bowlRings = [
    { label: 'Narendra Modi (132k)', cap: 132000, stroke: 'rgba(148,179,165,0.28)', dash: '4 4' },
    { label: 'Wembley (90k)', cap: 90000, stroke: 'rgba(148,179,165,0.34)', dash: '3 3' },
    { label: 'NBA Arena (20k)', cap: 20000, stroke: 'rgba(148,179,165,0.45)', dash: '2 2' },
  ];
  const currentScale = scaleRadius(stadium.capacity);
  const liveFillScale = scaleRadius(liveCrowd);

  return (
    <section className="capacity-viz-card" aria-labelledby={`${uid}-heading`}>
      <div className="viz-head">
        <div>
          <p className="eyebrow">Signature Scale &amp; Throughput Tool</p>
          <h2 id={`${uid}-heading`}>Capacity Visualizer &amp; Egress Estimator</h2>
          <p className="muted" style={{ margin: '0.3rem 0 0' }}>
            True-scale seating benchmark against world icons plus interactive matchday crowd clearance modeling.
          </p>
        </div>
        <div className="viz-callout">
          <div className="viz-callout-num">
            <strong>{formatNumber(stadium.capacity)}</strong>
            <span>Permanent Seats &middot; #{stadium.capacity_rank} Globally</span>
          </div>
        </div>
      </div>

      <div className="viz-charts-grid">
        <div className="viz-panel">
          <h3>True-Scale Capacity Bar Comparison</h3>
          <svg
            viewBox="0 0 540 250"
            className="viz-svg"
            role="img"
            aria-label={`Capacity bar comparison showing ${stadium.name} at ${formatNumber(stadium.capacity)} seats against global stadium benchmarks`}
          >
            {barRows.map((row, idx) => {
              const y = 16 + idx * 32;
              const maxBarW = 305;
              const w = Math.max(12, (row.capacity / MAX_BENCHMARK) * maxBarW);
              return (
                <g key={row.id}>
                  <text
                    x="148"
                    y={y + 15}
                    textAnchor="end"
                    className="viz-axis-label"
                    fill={row.isCurrent ? '#34d399' : undefined}
                    fontWeight={row.isCurrent ? 700 : 400}
                  >
                    {row.label}
                  </text>
                  <rect
                    x="158"
                    y={y + 2}
                    width={maxBarW}
                    height="18"
                    rx="4"
                    fill="rgba(8,16,13,0.75)"
                  />
                  <rect
                    x="158"
                    y={y + 2}
                    width={w}
                    height="18"
                    rx="4"
                    fill={row.isCurrent ? '#10b981' : 'rgba(148,179,165,0.3)'}
                    stroke={row.isCurrent ? '#fbbf24' : 'none'}
                    strokeWidth={row.isCurrent ? 1.5 : 0}
                  />
                  <text
                    x={164 + w}
                    y={y + 15}
                    className="viz-bar-val"
                    fill={row.isCurrent ? '#fbbf24' : '#eef6f1'}
                  >
                    {formatNumber(row.capacity)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="viz-panel">
          <h3>Concentric Area-Scaled Bowl Comparison</h3>
          <svg
            viewBox="0 0 340 240"
            className="viz-svg"
            role="img"
            aria-label={`Concentric bowl area comparison of ${stadium.name} (${formatNumber(stadium.capacity)} seats) versus Narendra Modi Stadium, Wembley Stadium, and a 20,000-seat NBA Arena`}
          >
            <g transform="translate(170,112)">
              {bowlRings.map((ring) => {
                const s = scaleRadius(ring.cap);
                return (
                  <ellipse
                    key={ring.label}
                    cx="0"
                    cy="0"
                    rx={136 * s}
                    ry={82 * s}
                    fill="none"
                    stroke={ring.stroke}
                    strokeWidth="1.2"
                    strokeDasharray={ring.dash}
                  />
                );
              })}

              {/* Selected stadium full capacity ellipse */}
              <ellipse
                cx="0"
                cy="0"
                rx={136 * currentScale}
                ry={82 * currentScale}
                fill="rgba(16,185,129,0.14)"
                stroke="#34d399"
                strokeWidth="2.4"
              />

              {/* Live attendance fill ellipse */}
              <ellipse
                cx="0"
                cy="0"
                rx={136 * liveFillScale}
                ry={82 * liveFillScale}
                fill="rgba(245,158,11,0.16)"
                stroke="#fbbf24"
                strokeWidth="1.5"
                strokeDasharray="5 3"
              />

              {/* Central floodlit turf pitch */}
              <rect x="-24" y="-15" width="48" height="30" rx="4" fill="#0b3b2c" stroke="#10b981" strokeWidth="1.2" />
              <line x1="0" y1="-15" x2="0" y2="15" stroke="#d1fae5" strokeWidth="0.9" opacity="0.7" />
              <circle cx="0" cy="0" r="5" fill="none" stroke="#d1fae5" strokeWidth="0.9" opacity="0.7" />
            </g>

            {/* Legend */}
            <g transform="translate(18,214)">
              <rect x="0" y="-8" width="12" height="10" rx="2" fill="rgba(16,185,129,0.25)" stroke="#34d399" strokeWidth="1.4" />
              <text x="17" y="1" className="viz-axis-label">
                {stadium.name.slice(0, 18)} (100%)
              </text>
              <rect x="166" y="-8" width="12" height="10" rx="2" fill="rgba(245,158,11,0.22)" stroke="#fbbf24" strokeWidth="1.3" />
              <text x="183" y="1" className="viz-axis-label">
                Live Fill ({attendancePct}%)
              </text>
            </g>
          </svg>
        </div>
      </div>

      <div className="egress-panel">
        <div className="egress-sliders">
          <div className="slider-group">
            <div className="slider-label-row">
              <label htmlFor={`${uid}-pct`}>Attendance Fill Rate</label>
              <span className="mono emerald-text">{attendancePct}%</span>
            </div>
            <input
              id={`${uid}-pct`}
              type="range"
              min={50}
              max={100}
              step={1}
              value={attendancePct}
              onChange={(e) => setAttendancePct(Number(e.target.value))}
            />
            <small className="muted">Slide between 50% midweek crowd and 100% championship sellout.</small>
          </div>

          <div className="slider-group">
            <div className="slider-label-row">
              <label htmlFor={`${uid}-flow`}>Gate Egress Flow Rate</label>
              <span className="mono gold-text">{formatNumber(flowRate)} fans/min</span>
            </div>
            <input
              id={`${uid}-flow`}
              type="range"
              className="slider-gold"
              min={2000}
              max={12000}
              step={250}
              value={flowRate}
              onChange={(e) => setFlowRate(Number(e.target.value))}
            />
            <small className="muted">Typical historic bowls clear ~3,500–5,500 fans/min; modern concourses reach 8,000–12,000.</small>
          </div>
        </div>

        <dl className="egress-readout">
          <div>
            <dt>Live Crowd in Bowl</dt>
            <dd className="emerald-text">{formatNumber(liveCrowd)}</dd>
          </div>
          <div>
            <dt>Full-Bowl Clearance</dt>
            <dd>
              {clearanceMinutes} min <small className="muted">({clearanceExactMin.toFixed(1)}m)</small>
            </dd>
          </div>
          <div>
            <dt>NBA Arena Scale</dt>
            <dd>{nbaMultiples}&times; arenas</dd>
          </div>
          <div>
            <dt>Record Peak Headroom</dt>
            <dd>
              {stadium.record_attendance === null
                ? 'Record not confirmed'
                : stadium.record_attendance > liveCrowd
                  ? `+${formatNumber(stadium.record_attendance - liveCrowd)}`
                  : 'At Record'}
            </dd>
          </div>
        </dl>

        <p className="egress-town-note">
          <strong>Equivalent Town Population:</strong> At {attendancePct}% capacity, {stadium.name} holds{' '}
          <strong>{formatNumber(liveCrowd)}</strong> people—{equivalentTown}.
        </p>
      </div>
    </section>
  );
}
