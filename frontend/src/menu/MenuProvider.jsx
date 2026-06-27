import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { getMenuItems } from '../api/client';
import { MenuContext } from './menuContext';

export default function MenuProvider({ children }) {
  const { currentUser, loading: authLoading } = useAuth();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!currentUser) {
      setMenuItems([]);
      setLoading(false);
      return;
    }

    let active = true;

    async function loadMenuItems() {
      try {
        const data = await getMenuItems();
        if (active) {
          setMenuItems(data ?? []);
        }
      } catch {
        if (active) {
          setMenuItems([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMenuItems();

    return () => {
      active = false;
    };
  }, [authLoading, currentUser]);

  const refreshMenu = useCallback(async () => {
    const data = await getMenuItems();
    setMenuItems(data ?? []);
    return data ?? [];
  }, []);

  const value = useMemo(
    () => ({
      menuItems,
      loading,
      refreshMenu,
    }),
    [menuItems, loading],
  );

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}
