import { useEffect, useState } from 'react';
import {
  checkBackendHealth,
  createItem,
  fetchAllMatches,
  fetchItems,
} from './api/api';
import './App.css';
import AuthSection from './components/AuthSection';
import BrowseSection from './components/BrowseSection';
import DashboardPreview from './components/DashboardPreview';
import Footer from './components/Footer';
import LandingSection from './components/LandingSection';
import MatchDetailView from './components/MatchDetailView';
import Navbar from './components/Navbar';
import ReportForm from './components/ReportForm';
import { INITIAL_ITEMS } from './data/mockItems';

function formatTimeAgo(dateString) {
  if (!dateString) return 'Just now';
  const diffMinutes = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / 60000
  );
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function normalizeItem(item, imagePreviewUrl = '') {
  return {
    ...item,
    id: item._id || item.id,
    timeAgo: item.timeAgo || formatTimeAgo(item.createdAt),
    accentColor:
      item.accentColor || (item.type === 'lost' ? '#d97706' : '#059669'),
    imageUrl: item.imageUrl || imagePreviewUrl,
  };
}

function App() {
  // Controls which section/page is currently displayed
  const [activeSection, setActiveSection] = useState('home');
  // Stores lost & found items in frontend state for interactive demoing
  const [items, setItems] = useState(INITIAL_ITEMS);
  // Stores live Lost-vs-Found match pairs returned by the backend
  const [liveMatches, setLiveMatches] = useState([]);
  // Stores the currently selected Lost/Found pair for Verify Pair detail view
  const [selectedMatchPair, setSelectedMatchPair] = useState(null);
  // Mock logged-in student state (null = logged out)
  const [currentUser, setCurrentUser] = useState(null);
  // Tracks whether the Express backend (/api/health) is reachable
  const [backendStatus, setBackendStatus] = useState({
    state: 'checking',
    message: 'Checking backend...',
  });

  useEffect(() => {
    const controller = new AbortController();

    checkBackendHealth(controller.signal)
      .then((data) => {
        setBackendStatus({
          state: data.status === 'ok' ? 'connected' : 'offline',
          message: data.message || 'Backend connected',
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setBackendStatus({
          state: 'offline',
          message: 'Backend offline',
        });
      });

    fetchItems(controller.signal)
      .then((dbItems) => {
        setItems(dbItems.map((item) => normalizeItem(item)));
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        // Keep fallback sample items if the database is temporarily unavailable
        console.warn('Could not load items from backend:', error.message);
      });

    fetchAllMatches(controller.signal)
      .then((dbMatches) => {
        setLiveMatches(dbMatches);
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        console.warn('Could not load matches from backend:', error.message);
      });

    return () => controller.abort();
  }, []);

  const handleNavigate = (sectionId) => {
    setActiveSection(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVerifyPair = (matchPair) => {
    setSelectedMatchPair(matchPair);
    handleNavigate('match-detail');
  };

  const handleAddItem = async (newItemPayload, imagePreviewUrl = '') => {
    const { item: savedItem, matches } = await createItem(newItemPayload);
    const normalized = normalizeItem(savedItem, imagePreviewUrl);
    setItems((prevItems) => [normalized, ...prevItems]);

    // Refresh dashboard match pairs in the background
    fetchAllMatches()
      .then((dbMatches) => setLiveMatches(dbMatches))
      .catch(() => {});

    return { item: normalized, matches };
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    handleNavigate('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    handleNavigate('home');
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'browse':
        return <BrowseSection items={items} onNavigate={handleNavigate} />;
      case 'report-lost':
        return (
          <ReportForm
            key="lost"
            mode="lost"
            onSubmitItem={handleAddItem}
            onNavigate={handleNavigate}
          />
        );
      case 'report-found':
        return (
          <ReportForm
            key="found"
            mode="found"
            onSubmitItem={handleAddItem}
            onNavigate={handleNavigate}
          />
        );
      case 'dashboard':
        return (
          <DashboardPreview
            items={items}
            liveMatches={liveMatches}
            currentUser={currentUser}
            onNavigate={handleNavigate}
            onVerifyPair={handleVerifyPair}
          />
        );
      case 'match-detail':
        return (
          <MatchDetailView
            match={selectedMatchPair}
            items={items}
            onBack={() => handleNavigate('dashboard')}
          />
        );
      case 'auth':
      case 'auth-signup':
        return (
          <AuthSection
            mode={activeSection === 'auth-signup' ? 'signup' : 'login'}
            onSwitchMode={(nextMode) =>
              handleNavigate(nextMode === 'signup' ? 'auth-signup' : 'auth')
            }
            onAuthSuccess={handleAuthSuccess}
          />
        );
      case 'home':
      default:
        return (
          <LandingSection
            onNavigate={handleNavigate}
            totalItems={items.length}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="main-content">{renderSection()}</main>

      <Footer onNavigate={handleNavigate} backendStatus={backendStatus} />
    </div>
  );
}

export default App;
