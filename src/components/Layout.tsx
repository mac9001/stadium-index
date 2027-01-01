import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { dataset } from '../data/db';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="32" height="32" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#0f1a15" stroke="#10b981" strokeWidth="1.5" />
              <ellipse cx="18" cy="19.5" rx="12.5" ry="8.2" fill="#15241d" stroke="#34d399" strokeWidth="1.3" />
              <ellipse cx="18" cy="19.5" rx="8" ry="4.8" fill="#0b3b2c" stroke="#10b981" strokeWidth="1" />
              <line x1="18" y1="14.7" x2="18" y2="24.3" stroke="#d1fae5" strokeWidth="0.9" opacity="0.85" />
              <circle cx="18" cy="19.5" r="1.8" fill="none" stroke="#d1fae5" strokeWidth="0.9" opacity="0.85" />
              <path d="M8 12.2L10.8 8.4M28 12.2L25.2 8.4" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="10.8" cy="8.4" r="1.6" fill="#f59e0b" />
              <circle cx="25.2" cy="8.4" r="1.6" fill="#f59e0b" />
            </svg>
            <span>Stadium Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/stadiums/">Stadiums</NavLink>
            <NavLink to="/ballparks/">3D Ballparks</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Stadium Index &middot; Open-data global atlas of {dataset.counts.stadiums} iconic world stadiums &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/stadiums/">Stadiums</Link>
            <Link to="/ballparks/">3D Ballparks</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
