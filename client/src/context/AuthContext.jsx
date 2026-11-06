import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { firebaseAuth } from '../services/firebase';
import api, { setAuthTokenGetter } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [localUser, setLocalUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => onAuthStateChanged(firebaseAuth, (user) => {
    setFirebaseUser(user);
    setAuthLoaded(true);
  }), []);

  useEffect(() => {
    setAuthTokenGetter(async () => firebaseAuth.currentUser?.getIdToken());
    return () => setAuthTokenGetter(null);
  }, []);

  const fetchLocalUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setLocalUser(res.data.data);
      setError(null);
      return res.data.data;
    } catch (err) {
      console.error('Failed to sync user with backend:', err);
      setError(err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED'
        ? 'Cannot reach the Pavitra Milan API. Start the server and check VITE_API_URL.'
        : err.response?.data?.message || 'Could not load your account from the server.');
      setLocalUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!authLoaded) return;
    let cancelled = false;
    const syncUser = async () => {
      if (!firebaseUser) {
        setLocalUser(null);
        setError(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        await fetchLocalUser();
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    syncUser();
    return () => { cancelled = true; };
  }, [authLoaded, firebaseUser?.uid, fetchLocalUser]);

  const refreshUser = useCallback(async () => {
    if (!firebaseUser) return null;
    setLoading(true);
    try { return await fetchLocalUser(); }
    finally { setLoading(false); }
  }, [firebaseUser, fetchLocalUser]);

  const logout = useCallback(async () => {
    try {
      await signOut(firebaseAuth);
      setLocalUser(null);
    } catch (err) { console.error('Logout failed:', err); }
  }, []);

  const updateUser = useCallback((data) => {
    setLocalUser((prev) => prev ? { ...prev, ...data } : prev);
  }, []);
  const clearError = useCallback(() => setError(null), []);
  const isAuthenticated = authLoaded && !!firebaseUser && !!localUser;

  return (
    <AuthContext.Provider value={{
      user: localUser,
      firebaseUser,
      loading: !authLoaded || loading,
      isFirebaseSignedIn: authLoaded && !!firebaseUser,
      isAuthenticated,
      isProfileComplete: localUser?.isProfileComplete ?? false,
      error,
      logout,
      updateUser,
      refreshUser,
      clearError,
      getToken: () => firebaseAuth.currentUser?.getIdToken(),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
