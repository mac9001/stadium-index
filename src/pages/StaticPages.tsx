import { Link } from 'react-router-dom';
import { dataset, formatNumber } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About Stadium Index</h1>
        <p>
          Stadium Index is an open-data global reference atlas profiling{' '}
          <strong>{dataset.counts.stadiums} iconic world stadiums</strong> across{' '}
          <strong>{dataset.counts.countries} countries</strong> and seven geographic regions—encompassing over{' '}
          <strong>{formatNumber(dataset.counts.totalSeats)} permanent seats</strong>. Built as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> reference network, it documents sports venues through
          measurable architectural, geographic, and crowd-flow data.
        </p>

        <h2>Normalized Relational Database Architecture</h2>
        <p>
          Every stadium dossier compiles from normalized relational CSV tables under <code>db/seed/</code> into a
          strictly validated SQLite database enforcing foreign-key integrity and numeric range constraints. Each record
          captures verified permanent seating capacity, all-time single-event attendance records, opening and major
          renovation years, benchmark construction or redevelopment investment in USD millions, primary sport, roof
          enclosure type, playing surface, home tenants, and exact WGS84 coordinates.
        </p>

        <h2>Capacity Visualizer &amp; Crowd Egress Estimator</h2>
        <p>
          Raw seating figures rarely convey the true physical footprint of a 100,000-seat megabowl versus a classic
          40,000-seat ballpark. Our signature <strong>Capacity Visualizer</strong> plots every venue on true-scale
          horizontal bar charts and area-proportional concentric bowl ellipses against six familiar benchmarks (an NBA
          Arena, Fenway Park, Wembley Stadium, Melbourne Cricket Ground, Michigan Stadium, and Narendra Modi Stadium).
          Paired with interactive Attendance Fill Rate and Gate Flow Rate sliders, visitors can estimate live matchday
          crowd sizes, full-bowl clearance times, and equivalent town populations.
        </p>

        <h2>Ballparks in 3D</h2>
        <p>
          The <Link to="/ballparks/">3D ballparks</Link> are our own illustrations, built from OpenStreetMap building
          outlines, public measurements and photographs. They are not official models, and Stadium Index is not
          connected with any team or league. Minor league and independent ballparks have their own pages and are not
          part of the capacity ranking.
        </p>

        <h2>Mapping, Sources &amp; Network Cross-Links</h2>
        <p>
          Venue specifications, opening dates, architectural notes, and historical highlights are synthesized from
          official stadium operator disclosures, tournament technical reports, architectural registries, and Wikipedia
          entries. Interactive global and regional maps render from Natural Earth 110m vector boundaries via{' '}
          <code>d3-geo</code> and <code>topojson-client</code>, linking to OpenStreetMap for street-level inspection.
          Curated cross-links connect stadiums to nearby cultural icons on Landmark Index, Bridge Index, Castle Index,
          and School Index.
        </p>
        <p>
          Noticed a completed stadium expansion, naming-rights update, or seating revision? Please send a correction via
          our <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Suggestions</p>
        <h1>Contact Stadium Index</h1>
        <p>
          We welcome seating capacity revisions, post-renovation updates (such as the ongoing Camp Nou and Estadio
          Azteca redevelopments), updated turf or roof specifications, broken cross-link reports, and nominations for
          notable world stadiums across underrepresented regions.
        </p>
        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            GitHub Issues:{' '}
            <a href="https://github.com/mac9001/stadium-index/issues" target="_blank" rel="noreferrer">
              mac9001/stadium-index
            </a>
          </li>
        </ul>
        <h2>What Helps Speed Up Data Updates</h2>
        <p>
          Because every stadium page builds automatically from our normalized CSV seeds in <code>db/seed/</code>, the
          fastest way to verify an edit is to include the stadium URL or ID slug, the specific column to revise (such
          as permanent capacity, record attendance, renovation year, roof type, surface, or home tenant), and an
          authoritative reference link such as an official club stadium guide, federation venue dossier, or architectural
          firm publication.
        </p>
        <h2>Editorial Scope &amp; Nomination Criteria</h2>
        <p>
          Stadium Index focuses on large outdoor and domed sporting stadiums—spanning association football cathedrals,
          American collegiate and NFL bowls, Test cricket ovals, every active Major League Baseball ballpark,
          international rugby grounds, and Olympic athletics centerpieces. Dedicated indoor basketball or hockey arenas
          generally fall outside the current {dataset.counts.stadiums}-stadium scope. When nominating a new venue,
          consider architectural distinctiveness, historic tournament milestones, regional representation, and verified
          seating documentation.
        </p>
        <h2>Media, Coordinates &amp; Cross-Link Reports</h2>
        <p>
          If you spot an imprecise coordinate pin on our Natural Earth maps, a broken cross-link to Landmark Index,
          Bridge Index, Castle Index, or School Index, or a recently completed turf conversion from natural grass to
          stitched hybrid turf, include the exact stadium slug in your subject line so we can verify and patch the
          normalized CSV seed cleanly.
        </p>
        <h2>Network Feedback &amp; Privacy</h2>
        <p>
          Submissions are reviewed in scheduled maintenance batches across the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. Any correspondence you email is read strictly to
          verify data improvements and reply to your inquiry; we never sell, share, or subscribe reader addresses to
          marketing lists. Review our <Link to="/privacy/">Privacy Policy</Link> and{' '}
          <Link to="/terms/">Terms of Use</Link>, or browse the <Link to="/stadiums/">full stadium directory</Link>.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Stadium Index is a static informational reference website operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not offer user accounts, ticketing checkout
          flows, comment boards, or personal data collection forms inside the site interface.
        </p>
        <h2>Hosting &amp; Infrastructure Logs</h2>
        <p>
          Our prerendered HTML, CSS, and vector mapping assets are delivered via Cloudflare Workers static assets. As is
          standard across modern content delivery networks, Cloudflare may process transient network metadata—such as IP
          addresses, requested paths, browser user-agents, and timestamps—strictly to serve pages reliably, mitigate
          abusive traffic, and preserve infrastructure security.
        </p>
        <h2>Analytics &amp; Advertising Integrations</h2>
        <p>
          When configured via build-time environment variables on production domains, this site may load Google Tag
          Manager, Google Analytics 4, and Google AdSense. Those third-party services may set cookies or read browser
          identifiers to measure aggregate traffic and serve relevant ads in accordance with Google’s privacy policies.
          You can control cookies through your browser settings or manage Google ad personalization directly in Google’s
          account settings.
        </p>
        <h2>External Links &amp; Sibling Indexes</h2>
        <p>
          Stadium dossiers include outbound reference links to Wikipedia, OpenStreetMap, and companion reference sites
          within the mainindex.fun network. Leaving this site transfers you to the destination domain’s own privacy
          policy and terms of service.
        </p>
        <h2>Children’s Privacy &amp; Regional Rights</h2>
        <p>
          Because Stadium Index maintains no user accounts, login profiles, or newsletter databases, it does not
          knowingly collect personal information from children or build persistent visitor profiles. Visitors in regions
          covered by privacy regulations such as GDPR or CCPA can manage third-party cookies via browser controls or
          request removal of any voluntary correction emails sent to us.
        </p>
        <h2>Policy Updates</h2>
        <p>
          We may update this Privacy Policy whenever hosting configurations or third-party analytics settings change,
          posting the updated revision date above. Questions may be directed through our{' '}
          <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to Stadium Index. By accessing or browsing this website, you agree to use its architectural profiles,
          maps, and interactive calculators solely for lawful educational, research, travel-planning, and informational
          reference purposes.
        </p>
        <h2>Informational Nature &amp; Measurement Variance</h2>
        <p>
          Seating capacities, all-time attendance records, opening and renovation dates, construction cost benchmarks,
          and interactive Crowd Egress estimates are compiled from public stadium references for comparative study.
          Because venues adjust seating configurations frequently between domestic leagues, FIFA tournaments, NFL games,
          and concerts—and because historical construction costs span different currencies and eras—figures should be
          treated as informed comparative estimates rather than official safety or fire-code certifications.
        </p>
        <h2>Ticketing, Events &amp; Venue Access</h2>
        <p>
          Stadium Index is not affiliated with any sports club, federation, stadium operator, or ticketing platform. We
          do not sell tickets or guarantee live match schedules, tour availability, bag policies, or public transit
          operations. Always verify matchday entry rules and accessibility details directly with the official venue
          operator before attending an event.
        </p>
        <h2>Intellectual Property &amp; Reuse</h2>
        <p>
          Website source code is licensed under the MIT License (Copyright © 2026 Maciej / mac9001). Factual stadium
          metrics draw upon public sporting and architectural records, while Natural Earth map geometries are in the
          public domain. Readers may link freely to any stadium dossier or quote brief factual excerpts with
          attribution. Automated scraping that degrades site availability or misrepresents our egress simulator as
          official emergency engineering guidance is prohibited.
        </p>
        <h2>Disclaimer &amp; Changes</h2>
        <p>
          Stadium Index is provided “as is” without warranties of any kind. We may revise these terms, stadium records,
          and visualization models as new renovations or corrections occur. Direct questions to our{' '}
          <Link to="/contact/">Contact page</Link>, or inspect our <Link to="/privacy/">Privacy Policy</Link> and{' '}
          <Link to="/about/">About page</Link>.
        </p>
      </article>
    </div>
  );
}
