import { MapPinIcon, SearchIcon, ShieldCheckIcon, SparkleIcon } from './Icons';

export default function LandingSection({ onNavigate, totalItems }) {
  return (
    <section className="landing-section">
      {/* Hero Banner */}
      <div className="hero-wrapper">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="hero-badge">
              <SparkleIcon size={14} />
              AI-Powered Campus Detective • Prototype
            </span>

            <h1 className="hero-title">
              Lost something on campus? Let our{' '}
              <span className="gradient-text">Detective</span> trace it back to you.
            </h1>

            <p className="hero-subtitle">
              A smart Lost &amp; Found hub for students and faculty. Report missing
              belongings in seconds, browse verified found items, and preview how
              intelligent clue matching reunites items faster.
            </p>

            <div className="hero-cta-group">
              <button
                type="button"
                className="btn btn-lost btn-lg"
                onClick={() => onNavigate('report-lost')}
              >
                Report Lost Item
              </button>
              <button
                type="button"
                className="btn btn-found btn-lg"
                onClick={() => onNavigate('report-found')}
              >
                Report Found Item
              </button>
              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={() => onNavigate('browse')}
              >
                <SearchIcon size={17} />
                Browse ({totalItems})
              </button>
            </div>

            <div className="hero-trust-row">
              <div className="trust-stat">
                <strong>94%</strong>
                <span>Target Match Accuracy</span>
              </div>
              <div className="trust-divider" />
              <div className="trust-stat">
                <strong>&lt; 60s</strong>
                <span>Quick Report Flow</span>
              </div>
              <div className="trust-divider" />
              <div className="trust-stat">
                <strong>Verified</strong>
                <span>Safe Campus Handover</span>
              </div>
            </div>
          </div>

          {/* Interactive-looking Detective UI Mockup Card */}
          <div className="hero-visual">
            <div className="detective-card">
              <div className="detective-card-header">
                <span className="dot red" />
                <span className="dot amber" />
                <span className="dot green" />
                <span className="detective-card-label">
                  Detective Match Preview (UI Concept)
                </span>
              </div>

              <div className="detective-match-box">
                <div className="match-item-row">
                  <span className="status-pill lost">LOST</span>
                  <div>
                    <p className="match-item-title">Student ID &amp; Metro Card</p>
                    <p className="match-item-meta">
                      <MapPinIcon size={13} /> North Gate Bus Stop • 45m ago
                    </p>
                  </div>
                </div>

                <div className="match-connector">
                  <span className="match-score-badge">
                    <SparkleIcon size={14} /> 94% Clue Match Preview
                  </span>
                </div>

                <div className="match-item-row">
                  <span className="status-pill found">FOUND</span>
                  <div>
                    <p className="match-item-title">Clear Lanyard w/ Blue Pass</p>
                    <p className="match-item-meta">
                      <ShieldCheckIcon size={13} /> Held at Campus Security Desk
                    </p>
                  </div>
                </div>
              </div>

              <div className="detective-card-footer">
                <span>Clues detected: &ldquo;clear holder&rdquo;, &ldquo;blue metro pass&rdquo;</span>
                <button
                  type="button"
                  className="btn-link-primary"
                  onClick={() => onNavigate('dashboard')}
                >
                  Open Dashboard →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="how-it-works">
        <div className="container">
          <div className="section-heading centered">
            <span className="section-eyebrow">HOW CLUEFINDER WORKS</span>
            <h2>Three simple steps from lost to found</h2>
            <p>
              Designed for busy college campuses where every minute counts when you
              misplace your laptop, keys, or student ID.
            </p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <div className="step-number">01</div>
              <h3>Submit a Clue Report</h3>
              <p>
                Post what you lost or found with location tags, timestamps, and a
                quick photo preview in under a minute.
              </p>
            </article>

            <article className="step-card">
              <div className="step-number">02</div>
              <h3>Detective Matching (Planned AI)</h3>
              <p>
                Our upcoming AI engine compares item descriptions, visual features,
                and campus zones to flag high-confidence pairs.
              </p>
            </article>

            <article className="step-card">
              <div className="step-number">03</div>
              <h3>Verify &amp; Reunite Safely</h3>
              <p>
                Owners answer a secret verification question before meeting at a
                trusted campus desk for handover.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
