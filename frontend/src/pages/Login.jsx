import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { CoffeeMarkIcon } from '../components/Icons';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, loading, signIn } = useAuth();
  const from = location.state?.from?.pathname ?? '/new-order';
  const [username, setUsername] = useState('@admin');
  const [password, setPassword] = useState('admin123');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && currentUser) {
      navigate(from, { replace: true });
    }
  }, [currentUser, from, loading, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage('');
    try {
      await signIn(username, password);
      navigate(from, { replace: true });
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--page-bg)] px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-[24px] border border-[var(--line)] bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-white">
            <CoffeeMarkIcon className="h-6 w-6" />
          </span>
          <div>
            <div className="font-serif text-[30px] leading-none text-[var(--text-main)]">Maison Café</div>
            <div className="mt-1 text-[14px] text-[var(--muted)]">Sign in</div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <label className="block">
            <div className="mb-2 text-[14px] font-semibold text-[var(--text-main)]">Username</div>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="w-full rounded-[14px] border border-[var(--line)] px-4 py-3 text-[16px] outline-none"
              placeholder="@admin"
              autoComplete="username"
            />
          </label>

          <label className="block">
            <div className="mb-2 text-[14px] font-semibold text-[var(--text-main)]">Password</div>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-[14px] border border-[var(--line)] px-4 py-3 text-[16px] outline-none"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </label>

          <div className="rounded-[16px] bg-[#f7f2e9] px-4 py-3 text-[14px] text-[#7d674f]">
            Demo accounts: <span className="font-semibold">@admin / admin123</span>, <span className="font-semibold">@manager / manager123</span>
          </div>

          {errorMessage ? (
            <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[14px] text-[#8f3a3a]">
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-[16px] bg-[var(--accent)] px-5 py-3 text-[16px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </form>
    </div>
  );
}
