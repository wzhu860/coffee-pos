import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../auth/useAuth';
import { getCompanyProfile, updateCompanyProfile as updateCompanyProfileRequest } from '../api/client';
import { CompanyProfileContext } from './companyProfileContext';

export default function CompanyProfileProvider({ children }) {
  const { currentUser, loading: authLoading } = useAuth();
  const [companyProfile, setCompanyProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!currentUser) {
      setCompanyProfile(null);
      setLoading(false);
      return;
    }

    let active = true;

    async function loadCompanyProfile() {
      try {
        const profile = await getCompanyProfile();
        if (active) {
          setCompanyProfile(profile ?? null);
        }
      } catch {
        if (active) {
          setCompanyProfile(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCompanyProfile();

    return () => {
      active = false;
    };
  }, [authLoading, currentUser]);

  const refreshCompanyProfile = useCallback(async () => {
    const profile = await getCompanyProfile();
    setCompanyProfile(profile ?? null);
    return profile ?? null;
  }, []);

  const updateCompanyProfile = useCallback(async (payload) => {
    const updated = await updateCompanyProfileRequest(payload);
    setCompanyProfile(updated ?? null);
    return updated ?? null;
  }, []);

  const value = useMemo(
    () => ({
      companyProfile,
      loading,
      refreshCompanyProfile,
      updateCompanyProfile,
    }),
    [companyProfile, loading],
  );

  return <CompanyProfileContext.Provider value={value}>{children}</CompanyProfileContext.Provider>;
}
