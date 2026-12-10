import { MOCK_AI_MATCHES } from '../data/mockItems';
import { MapPinIcon, ShieldCheckIcon, SparkleIcon } from './Icons';

export default function DashboardPreview({
  items,
  liveMatches = [],
  currentUser,
  onNavigate,
  onVerifyPair,
}) {
  const lostCount = items.filter((item) => item.type === 'lost').length;
  const foundCount = items.filter((item) => item.type === 'found').length;
  const hasLiveMatches = liveMatches.length > 0;
  const displayedMatches = hasLiveMatches ? liveMatches : MOCK_AI_MATCHES;

  return (
    <section className="page-section">
      <div className="container">
        <div className="dashboard-header">
          <div className="section-heading">
            <span className="section-eyebrow">DASHBOARD PREVIEW</span>
            <h2>
              {currentUser
                ? `${currentUser.name}'s Detective Hub`
                : 'Campus Detective Dashboard Preview'}
            </h2>
            <p>
              Overview of active reports, safe handovers, and simulated AI match
              suggestions for your hackathon demo.
            </p>
          </div>

          <div className="dashboard-header-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate('browse')}
            >
              Browse All Items
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('report-lost')}
            >
              + New Report
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="kpi-grid">
          <div className="kpi-card card">
            <span className="kpi-label">Active Lost Reports</span>
            <strong className="kpi-value lost-text">{lostCount}</strong>
            <span className="kpi-sub">Tracked across campus zones</span>
          </div>
          <div className="kpi-card card">
            <span className="kpi-label">Found Items Logged</span>
            <strong className="kpi-value found-text">{foundCount}</strong>
            <span className="kpi-sub">Safely stored or held by finders</span>
          </div>
          <div className="kpi-card card">
            <span className="kpi-label">
              {hasLiveMatches ? 'Suggested Matches' : 'Detective Match Previews'}
            </span>
            <strong className="kpi-value match-text">
              {displayedMatches.length}
            </strong>
            <span className="kpi-sub">
              {hasLiveMatches
                ? 'Live text-matched pairs'
                : 'Sample UI match suggestions'}
            </span>
          </div>
          <div className="kpi-card card">
            <span className="kpi-label">Reunited This Month</span>
            <strong className="kpi-value">18</strong>
            <span className="kpi-sub">Demo campus milestone</span>
          </div>
        </div>

        {/* Two-column Dashboard Content */}
        <div className="dashboard-grid">
          {/* Left: AI Match Preview Panel */}
          <div className="card dash-panel">
            <div className="dash-panel-header">
              <div>
                <h3>
                  <SparkleIcon size={18} />{' '}
                  {hasLiveMatches
                    ? 'Suggested Lost & Found Matches'
                    : 'Detective Match Preview'}
                </h3>
                <p>
                  {hasLiveMatches
                    ? 'Matched by title, description, category, and location.'
                    : 'Mockup of how AI will pair Lost & Found reports using clues and locations.'}
                </p>
              </div>
              <span className="preview-tag">
                {hasLiveMatches ? 'Live Matches' : 'UI Preview'}
              </span>
            </div>

            <div className="match-list">
              {displayedMatches.map((match) => (
                <div key={match.id} className="match-pair-card">
                  <div className="match-pair-top">
                    <span className="confidence-pill">
                      {match.confidence}% {hasLiveMatches ? 'Match' : 'Match Preview'}
                    </span>
                    {match.timeDiff && (
                      <span className="time-text">{match.timeDiff}</span>
                    )}
                  </div>

                  <div className="match-pair-titles">
                    <div>
                      <small className="lost-text">LOST</small>
                      <p>{match.lostTitle}</p>
                    </div>
                    <span className="match-arrow" aria-hidden="true">
                      ⇄
                    </span>
                    <div>
                      <small className="found-text">FOUND</small>
                      <p>{match.foundTitle}</p>
                    </div>
                  </div>

                  <p className="match-reason">{match.reason}</p>

                  <div className="match-pair-bottom">
                    <span className="item-location">
                      <MapPinIcon size={14} /> {match.locationMatch}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      onClick={() => onVerifyPair(match)}
                    >
                      Verify Pair
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Recent Reports Table / Activity */}
          <div className="card dash-panel">
            <div className="dash-panel-header">
              <div>
                <h3>
                  <ShieldCheckIcon size={18} /> Recent Campus Reports
                </h3>
                <p>Live frontend state — includes anything you submit today.</p>
              </div>
            </div>

            <div className="recent-list">
              {items.slice(0, 5).map((item) => (
                <div key={item.id} className="recent-row">
                  <div className="recent-row-main">
                    <span className={`status-pill ${item.type}`}>
                      {item.type.toUpperCase()}
                    </span>
                    <div>
                      <p className="recent-title">{item.title}</p>
                      <span className="recent-meta">
                        {item.location} • {item.timeAgo}
                      </span>
                    </div>
                  </div>
                  <span className="case-status-badge">{item.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
