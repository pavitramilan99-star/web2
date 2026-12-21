import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useLanguage } from './context/LanguageContext';
import { LanguageProvider } from './context/LanguageContext';
import { FullPageLoader } from './components/common/Loader';

import Landing from './pages/Landing/Landing';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import SearchProfiles from './pages/SearchProfiles/SearchProfiles';
import ProfileCreate from './pages/ProfileCreate/ProfileCreate';
import ProfileEdit from './pages/ProfileEdit/ProfileEdit';
import ProfileDetails from './pages/ProfileDetails/ProfileDetails';
import Interests from './pages/Interests/Interests';
import Matches from './pages/Matches/Matches';
import Settings from './pages/Settings/Settings';
import ReportUser from './pages/ReportUser/ReportUser';
import About from './pages/About/About';
import PrivacyPolicy from './pages/PrivacyPolicy/PrivacyPolicy';
import NotFound from './pages/NotFound/NotFound';

/**
 * Protects a route — redirects unauthenticated users to /login.
 * If authenticated but profile is not complete, redirects to /profile/create.
 */
function ProtectedRoute({ children, allowIncompleteProfile = false }) {
  const { t } = useLanguage();
  const { isAuthenticated, hasSessionToken, isProfileComplete, loading, refreshUser, logout } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!hasSessionToken) return <Navigate to="/login" replace />;
  if (!isAuthenticated) {
    return (
      <main className="container section" role="alert" style={{ maxWidth: '640px', textAlign: 'center' }}>
        <h1>{t('system.connectionErrorTitle')}</h1>
        <p className="text-secondary">{t('system.connectionErrorDescription')}</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button className="btn btn-primary" onClick={refreshUser}>{t('system.retry')}</button>
          <button className="btn btn-outline" onClick={logout}>{t('nav.logout')}</button>
        </div>
      </main>
    );
  }
  if (!allowIncompleteProfile && !isProfileComplete) {
    return <Navigate to="/profile/edit" replace />;
  }
  return children;
}

/**
 * Redirect authenticated users away from auth pages (login/register).
 */
function AuthRoute({ children }) {
  const { user, isAuthenticated, hasSessionToken, isProfileComplete, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  if (hasSessionToken) {
    return <Navigate to={isAuthenticated && !isProfileComplete ? (user?.profile ? '/profile/edit' : '/profile/create') : '/dashboard'} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/about" element={<About />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />

      {/* Auth pages — redirect if already logged in */}
      <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
      <Route path="/register" element={<AuthRoute><Register /></AuthRoute>} />

      {/* Profile creation — must be authenticated, but profile can be incomplete */}
      <Route path="/profile/create" element={
        <ProtectedRoute allowIncompleteProfile={true}><ProfileCreate /></ProtectedRoute>
      } />

      {/* Protected — require both auth AND complete profile */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/search" element={<ProtectedRoute><SearchProfiles /></ProtectedRoute>} />
      <Route path="/profile/edit" element={<ProtectedRoute allowIncompleteProfile={true}><ProfileEdit /></ProtectedRoute>} />
      <Route path="/profile/:id" element={<ProtectedRoute><ProfileDetails /></ProtectedRoute>} />
      <Route path="/interests" element={<ProtectedRoute><Interests /></ProtectedRoute>} />
      <Route path="/matches" element={<ProtectedRoute><Matches /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/report/:userId" element={<ProtectedRoute><ReportUser /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </LanguageProvider>
  );
}
