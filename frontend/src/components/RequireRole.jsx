import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export default function RequireRole({ allowedRoles = [], children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--page-bg)] text-[var(--text-main)]">
        Loading…
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/new-order" replace />;
  }

  return children;
}
