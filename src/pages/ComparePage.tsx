import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { StadiumComparer } from '../components/StadiumComparer';
import {
  dataset,
  formatCost,
  formatNumber,
  formatOptionalNumber,
  roofTypesMap,
  sportsMap,
  surfacesMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function ComparePage() {
  const highlights = [
    dataset.stadiums.find((s) => s.id === 'narendra-modi-stadium'),
    dataset.stadiums.find((s) => s.id === 'michigan-stadium'),
    dataset.stadiums.find((s) => s.id === 'wembley-stadium'),
    dataset.stadiums.find((s) => s.id === 'camp-nou'),
    dataset.stadiums.find((s) => s.id === 'sofi-stadium'),
    dataset.stadiums.find((s) => s.id === 'maracana'),
    dataset.stadiums.find((s) => s.id === 'fenway-park'),
  ].filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Architectural Benchmark Tool</p>
        <h1>Compare World Stadiums</h1>
        <p className="hero-lead">
          Stack any two stadiums from the {dataset.counts.stadiums}-venue global atlas side by side. Measure permanent seating capacity,
          all-time attendance peaks, opening year, roof and playing-surface engineering, and estimated construction
          scale on true-scale charts.
        </p>
      </header>

      <StadiumComparer />

      <section className="section-block">
        <h2>Classic Archetype Benchmarks</h2>
        <ResponsiveTable
          caption="Representative stadium archetypes spanning cricket ovals, football cathedrals, NFL domes, and MLB jewel boxes"
          headers={['Stadium', 'Sport', 'Capacity', 'Record', 'Roof', 'Surface', 'Cost']}
          rows={highlights.map((s) => ({
            key: s.id,
            header: <Link to={`/stadiums/${s.id}/`}>{s.name}</Link>,
            numericIndices: [2, 3, 6],
            cells: [
              sportsMap.get(s.primary_sport_id)?.name ?? s.primary_sport_id,
              <span key="cap" className="mono">{formatNumber(s.capacity)}</span>,
              <span key="rec" className="mono">{formatOptionalNumber(s.record_attendance)}</span>,
              roofTypesMap.get(s.roof_type_id)?.name ?? s.roof_type_id,
              surfacesMap.get(s.surface_id)?.name ?? s.surface_id,
              <span key="cost" className="mono">{formatCost(s.construction_cost_usd_m)}</span>,
            ],
          }))}
        />
      </section>

      <article className="editorial-card">
        <h2>Comparing Stadium Scale Across Sports &amp; Eras</h2>
        <p>
          Putting a 132,000-seat cricket coliseum like Narendra Modi Stadium alongside a 37,755-seat historic baseball
          park like Fenway Park or a 5.5-billion-dollar translucent dome like SoFi Stadium illustrates why raw seat
          count tells only half the story. Collegiate American football bowls maximize continuous aluminum bench seating
          inside deep concrete saucers to clear 100,000 fans without multi-billion-dollar roof trusses, whereas modern
          urban football and NFL venues prioritize individual bucket seats, climate canopies, retractable turf trays,
          and expansive hospitality concourses.
        </p>
        <p>
          Comparing permanent capacity directly against all-time record attendance also reveals how safety regulations
          reshaped global sport. Historic concrete terraces at Maracanã (199,854), Rungrado 1st of May Stadium
          (190,000), and Gelora Bung Karno (150,000) once accommodated standing crowds far beyond today’s all-seated
          limits. Use the presets above or select any two venues to inspect these architectural trade-offs directly.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
