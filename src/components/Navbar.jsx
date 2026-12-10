import { useState } from 'react';
import { CloseIcon, MenuIcon, SearchIcon, UserIcon } from './Icons';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'browse', label: 'Browse Items' },
  { id: 'report-lost', label: 'Report Lost' },
  { id: 'report-found', label: 'Report Found' },
  { id: 'dashboard', label: 'Dashboard' },
];

export default function Navbar({ activeSection, onNavigate, currentUser, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (sectionId) => {
    onNavigate(sectionId);
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand Logo */}
        <button
          type="button"
          className="brand-btn"
          onClick={() => handleLinkClick('home')}
          aria-label="ClueFinder AI Home"
        >
          <span className="brand-icon">
            <SearchIcon size={18} />
          </span>
          <span className="brand-text">
            ClueFinder <span className="brand-ai">AI</span>
          </span>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="nav-links" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const isActive =
              activeSection === link.id ||
              (link.id === 'dashboard' && activeSection === 'match-detail');
            return (
              <button
                key={link.id}
                type="button"
                className={`nav-link ${isActive ? 'is-active' : ''}`}
                onClick={() => handleLinkClick(link.id)}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Auth Actions */}
        <div className="nav-actions">
          {currentUser ? (
            <div className="user-pill">
              <span className="user-avatar">
                <UserIcon size={15} />
              </span>
              <span className="user-name">{currentUser.name}</span>
              <button
                type="button"
                className="btn-link-subtle"
                onClick={onLogout}
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => handleLinkClick('auth')}
              >
                Log in
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleLinkClick('auth-signup')}
              >
                Sign up
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mobile-drawer">
          <div className="container mobile-drawer-inner">
            {NAV_LINKS.map((link) => {
              const isActive =
                activeSection === link.id ||
                (link.id === 'dashboard' && activeSection === 'match-detail');
              return (
                <button
                  key={link.id}
                  type="button"
                  className={`mobile-nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleLinkClick(link.id)}
                >
                  {link.label}
                </button>
              );
            })}
            <div className="mobile-auth-row">
              {currentUser ? (
                <button
                  type="button"
                  className="btn btn-outline full-width"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                >
                  Log out ({currentUser.name})
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-outline full-width"
                    onClick={() => handleLinkClick('auth')}
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary full-width"
                    onClick={() => handleLinkClick('auth-signup')}
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
