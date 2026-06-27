import { useLocation, useNavigate } from 'react-router-dom';
import { signIn } from '../auth/session';
import { CoffeeMarkIcon } from '../components/Icons';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname ?? '/new-order';

  function handleSignIn() {
    signIn();
    navigate(from, { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--page-bg)] px-4">
      <div className="w-full max-w-md rounded-[24px] border border-[var(--line)] bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-white">
            <CoffeeMarkIcon className="h-6 w-6" />
          </span>
          <div>
            <div className="font-serif text-[30px] leading-none text-[var(--text-main)]">Maison Café</div>
            <div className="mt-1 text-[14px] text-[var(--muted)]">Demo sign-in</div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="rounded-[16px] bg-[#f7f2e9] px-4 py-3 text-[14px] text-[#7d674f]">
            这是一个本地登录入口，用来让 <span className="font-semibold">Sign out</span> 真正可用。
          </div>
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full rounded-[16px] bg-[var(--accent)] px-5 py-3 text-[16px] font-semibold text-white"
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
}
