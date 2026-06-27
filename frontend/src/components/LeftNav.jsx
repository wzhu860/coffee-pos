import {
  ChevronRightIcon,
  DashboardIcon,
  OrderHistoryIcon,
  UsersIcon,
  DailyReportIcon,
  MenuIcon,
  ReceiptIcon,
  SettingsIcon,
  NewOrderIcon,
  CoffeeMarkIcon,
  LogoutIcon,
} from './Icons';
import { NavLink, useNavigate } from 'react-router-dom';
import { navigationItems } from '../config/navigation';
import { useAuth } from '../auth/useAuth';

const iconByKey = {
  dashboard: DashboardIcon,
  newOrder: NewOrderIcon,
  orderHistory: OrderHistoryIcon,
  dailyReport: DailyReportIcon,
  menu: MenuIcon,
  addOns: ReceiptIcon,
  users: UsersIcon,
  settings: SettingsIcon,
};
const fallbackIcon = MenuIcon;

export default function LeftNav() {
  const { currentUser, signOut } = useAuth();
  const navigate = useNavigate();
  const currentRole = currentUser?.role ?? '';

  return (
    <nav className="flex h-full w-full flex-col px-5 py-4">
      <NavLink to="/dashboard" className="flex items-center gap-3 rounded-[22px] px-1 py-3 text-left">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] text-white">
          <CoffeeMarkIcon className="h-5 w-5" />
        </span>
        <span className="font-serif text-[28px] leading-none tracking-[-0.03em] text-white">
          Maison Café
        </span>
      </NavLink>

      <div className="mt-6 space-y-1.5">
        {navigationItems.filter((item) => !item.roles || item.roles.includes(currentRole)).map((item) => {
          const Icon = iconByKey[item.key] ?? fallbackIcon;
          return (
            <NavLink
              key={item.key}
              to={item.path}
              className={({ isActive }) =>
                `flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[17px] transition ${
                  isActive
                    ? 'bg-[var(--sidebar-active)] text-[var(--accent)]'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="font-medium">{item.label}</span>
              <ChevronRightIcon className="ml-auto h-4 w-4 opacity-70" />
            </NavLink>
          );
        })}
      </div>

      <div className="mt-auto border-t border-white/10 pt-4">
        <div className="rounded-2xl px-3 py-4 text-white">
          <div className="text-[17px] font-semibold leading-tight">{currentUser?.fullName ?? '—'}</div>
          <div className="mt-1 text-sm text-white/55">{currentUser?.role ?? '—'}</div>
        </div>
        <button
          type="button"
          onClick={async () => {
            await signOut();
            navigate('/login', { replace: true });
          }}
          className="mt-2 flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-white/70 transition hover:bg-white/5 hover:text-white"
        >
          <LogoutIcon className="h-5 w-5" />
          <span className="font-medium">Sign out</span>
        </button>
      </div>
    </nav>
  );
}
