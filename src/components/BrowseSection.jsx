import { useMemo, useState } from 'react';
import { CATEGORIES } from '../data/mockItems';
import { ClockIcon, CloseIcon, MapPinIcon, SearchIcon, ShieldCheckIcon, TagIcon } from './Icons';

export default function BrowseSection({ items, onNavigate }) {
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType = typeFilter === 'all' || item.type === typeFilter;
      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      return matchesType && matchesCategory && matchesSearch;
    });
  }, [items, typeFilter, categoryFilter, searchQuery]);

  return (
    <section className="page-section">
      <div className="container">
        <div className="browse-header">
          <div className="section-heading">
            <span className="section-eyebrow">CAMPUS FEED</span>
            <h2>Browse Lost &amp; Found Items</h2>
            <p>
              Search reported items across campus buildings. Click any card to inspect
              clues and handover info.
            </p>
          </div>

          <div className="browse-quick-actions">
            <button
              type="button"
              className="btn btn-lost"
              onClick={() => onNavigate('report-lost')}
            >
              + Lost Item
            </button>
            <button
              type="button"
              className="btn btn-found"
              onClick={() => onNavigate('report-found')}
            >
              + Found Item
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="filter-bar card">
          <div className="search-input-wrap">
            <SearchIcon size={18} />
            <input
              type="search"
              placeholder="Search by item name, library, AirPods, keys..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search lost and found items"
            />
          </div>

          <div className="type-tabs" role="tablist" aria-label="Filter by report type">
            {[
              { id: 'all', label: 'All' },
              { id: 'lost', label: 'Lost' },
              { id: 'found', label: 'Found' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={typeFilter === tab.id}
                className={`type-tab ${typeFilter === tab.id ? 'is-active' : ''}`}
                onClick={() => setTypeFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            className="category-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Results Grid */}
        {filteredItems.length === 0 ? (
          <div className="empty-state card">
            <h3>No matching items found</h3>
            <p>Try clearing your search or switching category filters.</p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setTypeFilter('all');
                setCategoryFilter('All');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="items-grid">
            {filteredItems.map((item) => (
              <article key={item.id} className="item-card card">
                <div
                  className="item-card-banner"
                  style={{
                    background: item.imageUrl
                      ? 'var(--bg-subtle)'
                      : `linear-gradient(135deg, ${item.accentColor}18, ${item.accentColor}08)`,
                  }}
                >
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="item-card-img" />
                  ) : (
                    <span className="item-placeholder-label">{item.category}</span>
                  )}
                  <span className={`status-pill ${item.type}`}>
                    {item.type.toUpperCase()}
                  </span>
                </div>

                <div className="item-card-body">
                  <div className="item-meta-top">
                    <span className="tag-chip">
                      <TagIcon size={13} /> {item.category}
                    </span>
                    <span className="time-text">
                      <ClockIcon size={13} /> {item.timeAgo}
                    </span>
                  </div>

                  <h3 className="item-title">{item.title}</h3>
                  <p className="item-description">{item.description}</p>

                  <div className="item-location">
                    <MapPinIcon size={15} />
                    <span>{item.location}</span>
                  </div>
                </div>

                <div className="item-card-footer">
                  <span className="reporter-text">By {item.reporter}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => setSelectedItem(item)}
                  >
                    Inspect Clue
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-item-title"
          onClick={() => setSelectedItem(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className={`status-pill ${selectedItem.type}`}>
                {selectedItem.type === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
              </span>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setSelectedItem(null)}
                aria-label="Close item details"
              >
                <CloseIcon />
              </button>
            </div>

            <h3 id="modal-item-title" className="modal-title">
              {selectedItem.title}
            </h3>

            <div className="modal-meta-list">
              <div>
                <strong>Category:</strong> {selectedItem.category}
              </div>
              <div>
                <strong>Location:</strong> {selectedItem.location}
              </div>
              <div>
                <strong>Reported:</strong> {selectedItem.date} ({selectedItem.timeAgo})
              </div>
              <div>
                <strong>Status:</strong> {selectedItem.status}
              </div>
              {selectedItem.safeSpot && (
                <div>
                  <strong>Safe-Keeping Spot:</strong> {selectedItem.safeSpot}
                </div>
              )}
              {selectedItem.contactDetails && (
                <div>
                  <strong>Contact:</strong> {selectedItem.contactDetails}
                </div>
              )}
            </div>

            <p className="modal-desc">{selectedItem.description}</p>

            <div className="clue-callout">
              <ShieldCheckIcon size={18} />
              <div>
                <strong>Detective Clue / Verification:</strong>
                <p>{selectedItem.clue}</p>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedItem(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setSelectedItem(null);
                  onNavigate('auth');
                }}
              >
                {selectedItem.type === 'lost'
                  ? 'I Found This Item'
                  : 'Claim & Verify Ownership'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
