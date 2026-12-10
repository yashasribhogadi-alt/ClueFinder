import {
  ClockIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SparkleIcon,
  TagIcon,
} from './Icons';

function ItemDetailCard({ item, fallbackTitle, type }) {
  const isLost = type === 'lost';
  const displayItem = item || {
    type,
    title: fallbackTitle,
    description: 'Full item details are currently unavailable.',
    category: 'Unknown',
    location: 'Unknown',
    date: 'N/A',
    reporter: 'Campus Member',
    status: isLost ? 'Searching' : 'Awaiting Owner',
  };

  return (
    <article className="card pair-item-card">
      <div className="pair-item-header">
        <span className={`status-pill ${isLost ? 'lost' : 'found'}`}>
          {isLost ? 'LOST ITEM' : 'FOUND ITEM'}
        </span>
        <span className="case-status-badge">{displayItem.status}</span>
      </div>

      <h3 className="pair-item-title">{displayItem.title}</h3>

      <p className="pair-item-desc">{displayItem.description}</p>

      <div className="modal-meta-list pair-meta-grid">
        <div>
          <strong>
            <TagIcon size={13} /> Category:
          </strong>{' '}
          {displayItem.category}
        </div>
        <div>
          <strong>
            <MapPinIcon size={13} /> Location:
          </strong>{' '}
          {displayItem.location}
        </div>
        <div>
          <strong>
            <ClockIcon size={13} /> Date:
          </strong>{' '}
          {displayItem.date}
          {displayItem.timeAgo ? ` (${displayItem.timeAgo})` : ''}
        </div>
        <div>
          <strong>Reported By:</strong> {displayItem.reporter || 'Campus Member'}
        </div>
        {displayItem.contactDetails && (
          <div className="full-span">
            <strong>Contact Details:</strong> {displayItem.contactDetails}
          </div>
        )}
        {displayItem.safeSpot && (
          <div className="full-span">
            <strong>Safe-Keeping Spot:</strong> {displayItem.safeSpot}
          </div>
        )}
      </div>

      {displayItem.clue && (
        <div className="clue-callout">
          <ShieldCheckIcon size={18} />
          <div>
            <strong>
              {isLost
                ? 'Owner Identifying Clue:'
                : 'Finder Verification Question / Clue:'}
            </strong>
            <p>{displayItem.clue}</p>
          </div>
        </div>
      )}
    </article>
  );
}

export default function MatchDetailView({ match, items = [], onBack }) {
  if (!match) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="empty-state card">
            <h3>No matched pair selected</h3>
            <p>Select a match from the Dashboard to verify its details.</p>
            <button type="button" className="btn btn-primary" onClick={onBack}>
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Prefer full items returned by the matcher; fall back to matching against loaded items by ID
  const lostItem =
    match.lostItem ||
    items.find((item) => (item._id || item.id) === match.lostItemId);
  const foundItem =
    match.foundItem ||
    items.find((item) => (item._id || item.id) === match.foundItemId);

  return (
    <section className="page-section">
      <div className="container">
        <div className="pair-detail-topbar">
          <button type="button" className="btn btn-outline" onClick={onBack}>
            ← Back to Dashboard
          </button>
        </div>

        <div className="section-heading">
          <span className="section-eyebrow">PAIR VERIFICATION</span>
          <h2>Inspect Matched Lost &amp; Found Pair</h2>
          <p>
            Compare both reports side by side, check identifying clues, and
            verify ownership before handing over the item.
          </p>
        </div>

        {/* Match Score & Explanation Banner */}
        <div className="card pair-summary-card">
          <div className="pair-summary-top">
            <div className="pair-score-group">
              <span className="confidence-pill">
                <SparkleIcon size={14} /> {match.confidence}% Match Score
              </span>
              {match.locationMatch && (
                <span className="item-location">
                  <MapPinIcon size={14} /> {match.locationMatch}
                </span>
              )}
            </div>
            {match.timeDiff && <span className="time-text">{match.timeDiff}</span>}
          </div>

          <div className="pair-explanation">
            <strong>Why these items matched:</strong>
            <p>{match.reason}</p>
          </div>

          {match.matchedKeywords && match.matchedKeywords.length > 0 && (
            <div className="matched-keywords-row">
              <span className="keywords-label">Matched Keywords:</span>
              {match.matchedKeywords.map((word) => (
                <span key={word} className="keyword-chip">
                  {word}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Side-by-Side Lost & Found Details */}
        <div className="pair-comparison-grid">
          <ItemDetailCard
            item={lostItem}
            fallbackTitle={match.lostTitle}
            type="lost"
          />
          <ItemDetailCard
            item={foundItem}
            fallbackTitle={match.foundTitle}
            type="found"
          />
        </div>
      </div>
    </section>
  );
}
