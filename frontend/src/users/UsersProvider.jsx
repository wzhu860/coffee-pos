import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { getUsers } from '../api/client';
import { UsersContext } from './usersContext';

export default function UsersProvider({ children }) {
  const { currentUser, loading: authLoading } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!currentUser) {
      setUsers([]);
      setLoading(false);
      return;
    }

    let active = true;

    async function loadUsers() {
      try {
        const data = await getUsers();
        if (active) {
          setUsers(data ?? []);
        }
      } catch {
        if (active) {
          setUsers([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      active = false;
    };
  }, [authLoading, currentUser]);

  const refreshUsers = useCallback(async () => {
    const data = await getUsers();
    setUsers(data ?? []);
    return data ?? [];
  }, []);

  const value = useMemo(
    () => ({
      users,
      loading,
      refreshUsers,
    }),
    [users, loading],
  );

  return <UsersContext.Provider value={value}>{children}</UsersContext.Provider>;
}
