import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setAuthTokenGetter } from '../services/api';

const AuthContext = createContext();
const TOKEN_KEY = 'pavitra_milan_session';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [localUser, setLocalUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setAuthTokenGetter(async () => localStorage.getItem(TOKEN_KEY));
    return () => setAuthTokenGetter(null);
  }, []);

  const fetchLocalUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setLocalUser(res.data.data);
      setError(null);
      return res.data.data;
    } catch (err) {
      setError(err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED'
        ? 'Cannot reach the Pavitra Milan API. Start the server and check VITE_API_URL.'
        : err.response?.data?.message || 'Could not load your account from the server.');
      setLocalUser(null);
      if (err.response?.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const syncUser = async () => {
      if (!token) {
        setLocalUser(null);
        setError(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try { await fetchLocalUser(); }
      finally { if (!cancelled) setLoading(false); }
    };
    syncUser();
    return () => { cancelled = true; };
  }, [token, fetchLocalUser]);

  const acceptSession = useCallback(async (sessionToken) => {
    localStorage.setItem(TOKEN_KEY, sessionToken);
    setToken(sessionToken);
    setLoading(true);
    try { return await fetchLocalUser(); }
    finally { setLoading(false); }
  }, [fetchLocalUser]);

  const refreshUser = useCallback(async () => {
    if (!token) return null;
    setLoading(true);
    try { return await fetchLocalUser(); }
    finally { setLoading(false); }
  }, [token, fetchLocalUser]);

  const clearLocalSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setLocalUser(null);
    setError(null);
  }, []);

  const logout = useCallback(async () => {
    try { if (localStorage.getItem(TOKEN_KEY)) await api.post('/auth/logout'); }
    catch (err) { console.error('Logout failed:', err); }
    finally { clearLocalSession(); }
  }, [clearLocalSession]);

  const updateUser = useCallback((data) => {
    setLocalUser((prev) => prev ? { ...prev, ...data } : prev);
  }, []);
  const clearError = useCallback(() => setError(null), []);
  const isAuthenticated = !!token && !!localUser;

  return (
    <AuthContext.Provider value={{
      user: localUser,
      loading,
      hasSessionToken: !!token,
      isAuthenticated,
      isProfileComplete: localUser?.isProfileComplete ?? false,
      error,
      logout,
      clearLocalSession,
      updateUser,
      refreshUser,
      clearError,
      acceptSession,
      getToken: () => localStorage.getItem(TOKEN_KEY),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
