import { useState } from 'react';
import { fetchItemMatches } from '../api/api';
import { CATEGORIES, CAMPUS_LOCATIONS } from '../data/mockItems';
import { MapPinIcon, ShieldCheckIcon, SparkleIcon, UploadIcon } from './Icons';

export default function ReportForm({ mode, onSubmitItem, onNavigate }) {
  const isLost = mode === 'lost';

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [location, setLocation] = useState(CAMPUS_LOCATIONS[0]);
  const [date, setDate] = useState('2026-12-10');
  const [description, setDescription] = useState('');
  const [clue, setClue] = useState('');
  const [safeSpot, setSafeSpot] = useState('Campus Security Desk');
  const [reporter, setReporter] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [lastSubmittedId, setLastSubmittedId] = useState('');
  const [suggestedMatches, setSuggestedMatches] = useState(null);
  const [isRefreshingMatches, setIsRefreshingMatches] = useState(false);

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    // Client-side image preview only (no upload to server yet)
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim() || !description.trim() || !contactDetails.trim()) return;

    setIsSubmitting(true);
    setErrorNotice('');
    setSubmittedNotice('');
    setSuggestedMatches(null);

    const payload = {
      type: mode,
      title: title.trim(),
      category,
      location,
      date,
      description: description.trim(),
      contactDetails: contactDetails.trim(),
      clue: clue.trim() || 'No extra verification clue provided',
      safeSpot: isLost ? undefined : safeSpot.trim(),
      reporter: reporter.trim() || 'Campus Member',
    };

    try {
      const { item: savedItem, matches } = await onSubmitItem(payload, previewUrl);
      setSubmittedNotice(
        `"${savedItem.title}" was saved to the database (${isLost ? 'Lost' : 'Found'} items).`
      );
      setLastSubmittedId(savedItem.id || savedItem._id || '');
      setSuggestedMatches(matches || []);

      // Reset form fields
      setTitle('');
      setDescription('');
      setContactDetails('');
      setClue('');
      setPreviewUrl('');
    } catch (error) {
      setErrorNotice(
        error.message || 'Could not save report. Make sure the backend and MongoDB are running.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefreshMatches = async () => {
    if (!lastSubmittedId) return;
    setIsRefreshingMatches(true);
    try {
      const freshMatches = await fetchItemMatches(lastSubmittedId);
      setSuggestedMatches(freshMatches);
    } catch (error) {
      setErrorNotice(error.message || 'Could not refresh matches.');
    } finally {
      setIsRefreshingMatches(false);
    }
  };

  return (
    <section className="page-section">
      <div className="container narrow-container">
        <div className="section-heading">
          <span className={`status-pill ${isLost ? 'lost' : 'found'}`}>
            {isLost ? 'LOST ITEM REPORT' : 'FOUND ITEM REPORT'}
          </span>
          <h2>
            {isLost
              ? 'Report a Missing Belonging'
              : 'Report an Item You Found on Campus'}
          </h2>
          <p>
            {isLost
              ? 'Share clear details and unique identifiers so finders and the Detective matcher can spot your item.'
              : 'Thank you for helping a fellow student! Add a hidden verification clue so only the rightful owner can claim it.'}
          </p>
        </div>

        {submittedNotice && (
          <div className="alert-success" role="status">
            <div>
              <strong>Report saved!</strong> {submittedNotice}
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => onNavigate('browse')}
            >
              View in Browse →
            </button>
          </div>
        )}

        {errorNotice && (
          <div className="alert-error" role="alert">
            <div>
              <strong>Submission failed:</strong> {errorNotice}
            </div>
          </div>
        )}

        {suggestedMatches !== null && (
          <div className="card dash-panel submitted-matches-panel">
            <div className="dash-panel-header">
              <div>
                <h3>
                  <SparkleIcon size={18} /> Suggested Matches (
                  {suggestedMatches.length})
                </h3>
                <p>
                  {suggestedMatches.length > 0
                    ? `Possible ${isLost ? 'Found' : 'Lost'} item matches based on title, description, category, and location.`
                    : `No matching ${isLost ? 'Found' : 'Lost'} items found yet in MongoDB.`}
                </p>
              </div>
              {lastSubmittedId && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  onClick={handleRefreshMatches}
                  disabled={isRefreshingMatches}
                >
                  {isRefreshingMatches ? 'Checking...' : 'Re-check Matches'}
                </button>
              )}
            </div>

            {suggestedMatches.length > 0 && (
              <div className="match-list">
                {suggestedMatches.map((match) => (
                  <div
                    key={match.item._id || match.item.id}
                    className="match-pair-card"
                  >
                    <div className="match-pair-top">
                      <span className="confidence-pill">
                        {match.score}% Match
                      </span>
                      <span className={`status-pill ${match.item.type}`}>
                        {match.item.type.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="item-title">{match.item.title}</h4>
                    <p className="match-reason">{match.explanation}</p>

                    <div className="match-pair-bottom">
                      <span className="item-location">
                        <MapPinIcon size={14} /> {match.item.location} •{' '}
                        {match.item.category}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => onNavigate('browse')}
                      >
                        Inspect in Browse
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <form className="card form-card" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full-span">
              <label htmlFor={`${mode}-title`}>Item Title *</label>
              <input
                id={`${mode}-title`}
                type="text"
                required
                placeholder={
                  isLost
                    ? 'e.g., Space Gray iPad Air with Apple Pencil'
                    : 'e.g., Blue Herschel Backpack found near Room 204'
                }
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor={`${mode}-category`}>Category</label>
              <select
                id={`${mode}-category`}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor={`${mode}-location`}>
                {isLost ? 'Last Seen Location' : 'Found Location'}
              </label>
              <select
                id={`${mode}-location`}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor={`${mode}-date`}>
                {isLost ? 'Date Lost' : 'Date Found'}
              </label>
              <input
                id={`${mode}-date`}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor={`${mode}-reporter`}>Your Name / Campus Handle</label>
              <input
                id={`${mode}-reporter`}
                type="text"
                placeholder="e.g., Alex P. (CS '27)"
                value={reporter}
                onChange={(e) => setReporter(e.target.value)}
              />
            </div>

            <div className="form-group full-span">
              <label htmlFor={`${mode}-contact`}>Contact Details *</label>
              <input
                id={`${mode}-contact`}
                type="text"
                required
                placeholder="e.g., alex@university.edu or 555-0192"
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
              />
            </div>

            {!isLost && (
              <div className="form-group full-span">
                <label htmlFor="found-safespot">Where is the item currently kept?</label>
                <input
                  id="found-safespot"
                  type="text"
                  placeholder="e.g., Library Front Desk, Campus Security, or With Me"
                  value={safeSpot}
                  onChange={(e) => setSafeSpot(e.target.value)}
                />
              </div>
            )}

            <div className="form-group full-span">
              <label htmlFor={`${mode}-description`}>Detailed Description *</label>
              <textarea
                id={`${mode}-description`}
                rows="3"
                required
                placeholder={
                  isLost
                    ? 'Describe color, brand, case, scratches, or contents inside...'
                    : 'Describe general appearance without giving away every secret detail...'
                }
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group full-span">
              <label htmlFor={`${mode}-clue`}>
                {isLost
                  ? 'Unique Identifying Clue (Stickers, engraving, wallpaper)'
                  : 'Verification Question / Secret Clue for Owner'}
              </label>
              <input
                id={`${mode}-clue`}
                type="text"
                placeholder={
                  isLost
                    ? 'e.g., Yellow hackathon sticker on the back'
                    : 'e.g., Ask owner to name the sticker or lockscreen photo'
                }
                value={clue}
                onChange={(e) => setClue(e.target.value)}
              />
            </div>

            <div className="form-group full-span">
              <label htmlFor={`${mode}-photo`}>Photo Upload Preview (Optional)</label>
              <label htmlFor={`${mode}-photo`} className="upload-dropzone">
                <input
                  id={`${mode}-photo`}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleImageSelect}
                />
                {previewUrl ? (
                  <div className="upload-preview-box">
                    <img src={previewUrl} alt="Selected item preview" />
                    <span>Click to replace image preview</span>
                  </div>
                ) : (
                  <div className="upload-placeholder">
                    <UploadIcon />
                    <span>Click to select an image from your device</span>
                    <small>Local preview only — no backend upload yet</small>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="form-footer">
            <span className="form-note">
              <ShieldCheckIcon size={16} />
              Reports are saved to MongoDB and shown in Browse &amp; Dashboard.
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`btn btn-lg ${isLost ? 'btn-lost' : 'btn-found'}`}
            >
              {isSubmitting
                ? 'Submitting...'
                : isLost
                  ? 'Submit Lost Report'
                  : 'Submit Found Report'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
