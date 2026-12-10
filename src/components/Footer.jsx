import { SearchIcon } from './Icons';

export default function Footer({ onNavigate, backendStatus }) {
  const statusState = backendStatus?.state || 'checking';
  const statusLabel =
    statusState === 'connected'
      ? 'Backend Connected'
      : statusState === 'offline'
        ? 'Backend Offline'
        : 'Checking Backend...';

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="brand-btn static">
            <span className="brand-icon">
              <SearchIcon size={16} />
            </span>
            <span className="brand-text">
              ClueFinder <span className="brand-ai">AI</span>
            </span>
          </div>
          <p className="footer-tagline">
            College Hackathon Prototype • Frontend UI for AI-Powered Lost &amp;
            Found Detective.
          </p>
          <div
            className={`backend-status-pill is-${statusState}`}
            title={backendStatus?.message}
            aria-live="polite"
          >
            <span className="status-dot" aria-hidden="true" />
            <span>{statusLabel}</span>
          </div>
        </div>

        <div className="footer-links">
          <button type="button" onClick={() => onNavigate('home')}>
            Home
          </button>
          <button type="button" onClick={() => onNavigate('browse')}>
            Browse Items
          </button>
          <button type="button" onClick={() => onNavigate('report-lost')}>
            Report Lost
          </button>
          <button type="button" onClick={() => onNavigate('report-found')}>
            Report Found
          </button>
          <button type="button" onClick={() => onNavigate('dashboard')}>
            Dashboard
          </button>
        </div>
      </div>
    </footer>
  );
}
