import { useEffect, useMemo, useState } from 'react';
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from '../api/client';
import { AuthContext } from './authContext';

export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      try {
        const user = await getCurrentUser();
        if (active) {
          setCurrentUser(user ?? null);
        }
      } catch {
        if (active) {
          setCurrentUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCurrentUser();

    return () => {
      active = false;
    };
  }, []);

  async function refreshCurrentUser() {
    const user = await getCurrentUser();
    setCurrentUser(user ?? null);
    return user ?? null;
  }

  async function signIn(username, password) {
    const user = await loginRequest({ username, password });
    setCurrentUser(user ?? null);
    return user;
  }

  async function signOut() {
    try {
      await logoutRequest();
    } finally {
      setCurrentUser(null);
    }
  }

  const value = useMemo(
    () => ({
      currentUser,
      loading,
      signIn,
      signOut,
      refreshCurrentUser,
    }),
    [currentUser, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
