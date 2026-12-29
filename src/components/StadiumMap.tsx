import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { dataset, formatCoords, formatNumber } from '../data/db';
import type { Stadium } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  stadiums: Stadium[];
  focusStadium?: Stadium;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function StadiumMap({
  stadiums,
  focusStadium,
  height = 410,
  defaultZoom = Boolean(focusStadium),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusStadium);
  const canZoomCollection = !focusStadium && stadiums.length > 0 && stadiums.length < dataset.stadiums.length;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `si-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusStadium) {
      const spanLat = 16;
      const spanLon = 28;
      const s = Math.max(-80, focusStadium.lat - spanLat);
      const n = Math.min(82, focusStadium.lat + spanLat);
      const w = Math.max(-178, focusStadium.lon - spanLon);
      const e = Math.min(178, focusStadium.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && stadiums.length > 0 && canZoomCollection) {
      const lats = stadiums.map((s) => s.lat);
      const lons = stadiums.map((s) => s.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(8, latSpan * 0.35);
        const lonPad = Math.max(12, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-80, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusStadium, stadiums, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const osmUrl = focusStadium
    ? `https://www.openstreetmap.org/?mlat=${focusStadium.lat}&mlon=${focusStadium.lon}#map=15/${focusStadium.lat}/${focusStadium.lon}`
    : '';

  const focusXY = focusStadium ? project(focusStadium.lon, focusStadium.lat) : null;

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to region
          </button>
          <span className="map-toolbar-meta muted">
            {focusStadium
              ? `Centered on ${focusStadium.name} with regional peers`
              : `${stadiums.length} stadium${stadiums.length === 1 ? '' : 's'} plotted`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusStadium
              ? `Natural Earth location map centered on ${focusStadium.name} in ${focusStadium.country_name}`
              : `Natural Earth world map showing ${stadiums.length} global stadiums scaled by capacity`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {stadiums
                .filter((s) => s.id !== focusStadium?.id)
                .map((s) => {
                  const xy = project(s.lon, s.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  const radius = 3.2 + (Math.sqrt(s.capacity / 132000) * 3.8);
                  return (
                    <Link key={s.id} to={`/stadiums/${s.id}/`}>
                      <circle
                        className={s.capacity >= 100000 ? 'map-pin-colossus' : 'map-pin-peer'}
                        cx={xy[0]}
                        cy={xy[1]}
                        r={radius}
                      >
                        <title>{`${s.name} (${s.city}, ${s.country_name}) — ${formatNumber(s.capacity)} seats`}</title>
                      </circle>
                    </Link>
                  );
                })}
            </g>

            {focusStadium && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={19} />
                <circle className="map-pin-ring" r={11.5} />
                <ellipse className="map-pin-active" cx={0} cy={0} rx={6.5} ry={4.6}>
                  <title>{`${focusStadium.name} — ${formatCoords(focusStadium.lat, focusStadium.lon)}`}</title>
                </ellipse>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusStadium && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusStadium.name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusStadium.city}, {focusStadium.country_name}
            </span>
            <span className="map-site-tag">{formatCoords(focusStadium.lat, focusStadium.lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusStadium.region_name}</span>
              <span> &middot; Opened {focusStadium.opened_year}</span>
              <span> &middot; {formatNumber(focusStadium.capacity)} seats</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
