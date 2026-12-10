import { useState } from 'react';
import { ShieldCheckIcon, SparkleIcon } from './Icons';

export default function AuthSection({ mode, onSwitchMode, onAuthSuccess }) {
  const isSignup = mode === 'signup';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) return;

    const displayName = isSignup
      ? fullName.trim() || 'Campus Student'
      : email.split('@')[0];

    // Frontend-only mock login state (no backend authentication yet)
    onAuthSuccess({
      name: displayName,
      email: email.trim(),
      department,
    });
  };

  const handleDemoFill = () => {
    setFullName('Jordan Patel');
    setEmail('jordan.patel@university.edu');
    setDepartment('Computer Science');
    setPassword('hackathon2026');
  };

  return (
    <section className="page-section">
      <div className="container auth-layout">
        {/* Left Info Panel */}
        <div className="auth-info-panel">
          <span className="hero-badge">
            <SparkleIcon size={14} /> Campus Verified Access
          </span>
          <h2>
            {isSignup
              ? 'Join your campus Lost & Found network'
              : 'Welcome back, Detective'}
          </h2>
          <p>
            Sign in with your college email to track reported items, answer
            verification clues, and view Detective AI match alerts in your
            dashboard.
          </p>

          <ul className="auth-perks">
            <li>
              <ShieldCheckIcon size={18} />
              <span>Keep personal contact details hidden until verified</span>
            </li>
            <li>
              <ShieldCheckIcon size={18} />
              <span>Track lost &amp; found case status in real time</span>
            </li>
            <li>
              <ShieldCheckIcon size={18} />
              <span>Instant notifications when potential matches appear</span>
            </li>
          </ul>
        </div>

        {/* Right Auth Card */}
        <div className="card auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              className={`auth-tab ${!isSignup ? 'is-active' : ''}`}
              onClick={() => onSwitchMode('login')}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              className={`auth-tab ${isSignup ? 'is-active' : ''}`}
              onClick={() => onSwitchMode('signup')}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {isSignup && (
              <>
                <div className="form-group">
                  <label htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    placeholder="e.g., Jordan Patel"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="auth-dept">Department / Major</label>
                  <select
                    id="auth-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Business & Design">Business &amp; Design</option>
                    <option value="Faculty / Staff">Faculty / Staff</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="auth-email">Campus Email</label>
              <input
                id="auth-email"
                type="email"
                required
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password">Password</label>
              <div className="password-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg full-width">
              {isSignup ? 'Create Student Account' : 'Log In to Dashboard'}
            </button>

            <button
              type="button"
              className="btn btn-outline full-width"
              onClick={handleDemoFill}
            >
              Fill Sample Student Credentials (Demo)
            </button>

            <p className="auth-disclaimer">
              Frontend UI only — clicking submit simulates signing in without a
              backend server.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
