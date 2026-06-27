import { useAuth } from '../auth/useAuth';
import LeftNav from './LeftNav';

export default function AppShell({ children }) {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen bg-[var(--page-bg)] text-[var(--text-main)]">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="sticky top-0 h-screen w-[280px] shrink-0 overflow-y-auto border-r border-[var(--line)] bg-[var(--sidebar)] text-white sm:w-[300px]">
          <LeftNav />
        </aside>

        <main className="min-w-0 flex-1 px-5 py-5 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-center justify-end">
            <div className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-right shadow-sm">
              <div className="text-[14px] font-semibold text-[var(--text-main)]">{currentUser?.fullName ?? '—'}</div>
              <div className="text-[12px] text-[var(--muted)]">{currentUser?.role ?? '—'}</div>
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
