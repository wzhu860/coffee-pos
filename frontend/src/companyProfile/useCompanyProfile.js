import { useContext } from 'react';
import { CompanyProfileContext } from './companyProfileContext';

export function useCompanyProfile() {
  const context = useContext(CompanyProfileContext);
  if (!context) {
    throw new Error('useCompanyProfile must be used within CompanyProfileProvider');
  }
  return context;
}
