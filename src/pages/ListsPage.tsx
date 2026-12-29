import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { StadiumCard } from '../components/StadiumCard';
import {
  dataset,
  formatCost,
  formatNumber,
  LIST_DEFS,
  listsMap,
  roofTypesMap,
  sportsMap,
} from '../data/db';
import { buildListEditorial, HOME_FAQS } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 8 Collections</p>
          <h1>Top 10 World Stadium Lists</h1>
          <p className="hero-lead">
            Explore eight curated Top 10 rankings derived directly from our normalized SQLite stadium database—spanning
            the world’s largest seating bowls, iconic association football cathedrals, 100,000+ American football bowls,
            cricket ovals, retractable roofs and domes, oldest historic grounds, record crowds, and Olympic/World Cup
            finals venues.
          </p>
        </header>

        <section className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.stadiums)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="tile-leader">
                    #1: <strong>{top.name}</strong> ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </section>

        <article className="editorial-card">
          <h2>Why Measure Great Stadiums Across Eight Different Lenses?</h2>
          <p>
            No single leaderboard captures everything that makes a sports stadium unforgettable. Permanent seating
            capacity rewards massive collegiate bowls and Asian cricket super-structures; all-time attendance records
            spotlight legendary twentieth-century concrete terraces like Maracanã, Estadio Azteca, and Salt Lake
            Stadium; heritage opening dates honor nineteenth-century temples such as Lord’s Cricket Ground (1814),
            Sydney Cricket Ground (1848), and Anfield (1884).
          </p>
          <p>
            Meanwhile, retractable-roof and fixed-dome rankings showcase modern structural engineering—from Santiago
            Bernabéu’s retractable roof and subterranean grass greenhouse to Mercedes-Benz Stadium’s eight-petal iris
            oculus. Open any collection above to inspect ranked venue cards, a responsive metric table, regional context,
            and methodology FAQs, or jump directly to the <Link to="/compare/">Stadium Comparer</Link>.
          </p>
        </article>

        <FaqAccordion items={HOME_FAQS} />
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated ranking called “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.stadiums);
  const editorial = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Stadium Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <section className="stadium-grid">
        {items.map((s, idx) => (
          <StadiumCard
            key={s.id}
            stadium={s}
            showMetricBadge={`#${idx + 1} · ${list.getMetric(s)}`}
          />
        ))}
      </section>

      <ResponsiveTable
        caption={`${list.title} — ranked metric breakdown`}
        headers={['Stadium', 'Country', 'Sport', 'Roof', list.metricLabel, 'Capacity', 'Opened', 'Cost']}
        rows={items.map((s) => ({
          key: s.id,
          header: <Link to={`/stadiums/${s.id}/`}>{s.name}</Link>,
          numericIndices: [4, 5, 6, 7],
          cells: [
            <Link key="country" to={`/countries/${s.country_id}/`}>{s.country_name}</Link>,
            sportsMap.get(s.primary_sport_id)?.name ?? s.primary_sport_id,
            roofTypesMap.get(s.roof_type_id)?.name ?? s.roof_type_id,
            <span key="metric" className="mono gold-text">{list.getMetric(s)}</span>,
            <span key="cap" className="mono">{formatNumber(s.capacity)}</span>,
            <span key="yr" className="mono">{s.opened_year}</span>,
            <span key="cost" className="mono">{formatCost(s.construction_cost_usd_m)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Analysis &amp; Architectural Perspective</h2>
        {editorial.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={editorial.faqs} />

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
