import { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import {
  CakeIcon,
  CoffeeMarkIcon,
  FoodIcon,
  JuiceIcon,
  MenuIcon,
  TeaIcon,
} from '../components/Icons';
import { getDashboardStats } from '../api/client';
import { formatCurrency } from '../utils/format';

const categoryIcons = {
  Coffee: CoffeeMarkIcon,
  Food: FoodIcon,
  Tea: TeaIcon,
  Juice: JuiceIcon,
  Cake: CakeIcon,
};

export default function DashboardPage() {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;
    getDashboardStats()
      .then((data) => {
        if (active && data) {
          setDashboardStats(data);
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : 'Failed to load dashboard');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (isLoading && !dashboardStats) {
    return (
      <PageShell title="Dashboard" subtitle="Live summary from the backend">
        <div className="rounded-[18px] border border-[var(--line)] bg-white px-6 py-8 text-[16px] text-[var(--muted)]">
          Loading dashboard…
        </div>
      </PageShell>
    );
  }

  const stats = dashboardStats ?? {
    todayRevenue: 0,
    avgOrderValue: 0,
    itemsSold: 0,
    menuItemCount: 0,
    todayOrderCount: 0,
    weeklyRevenue: [],
    salesByCategory: [],
    topItemsToday: [],
  };

  return (
    <PageShell title="Dashboard" subtitle="Live summary from the backend">
      {errorMessage ? (
        <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[15px] text-[#8f3a3a]">
          {errorMessage}
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-4">
        <StatCard
          title="Today’s Revenue"
          value={formatCurrency(stats.todayRevenue)}
          subtitle={`${stats.todayOrderCount} orders`}
          icon={MenuIcon}
        />
        <StatCard
          title="Avg Order Value"
          value={formatCurrency(stats.avgOrderValue)}
          subtitle="per transaction"
          icon={CoffeeMarkIcon}
        />
        <StatCard
          title="Items Sold"
          value={String(stats.itemsSold)}
          subtitle="today"
          icon={CoffeeMarkIcon}
        />
        <StatCard
          title="Menu Items"
          value={String(stats.menuItemCount)}
          subtitle="available"
          icon={MenuIcon}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="rounded-[20px] border border-[var(--line)] bg-white p-6 shadow-[0_1px_0_rgba(0,0,0,0.03)]">
          <h2 className="font-serif text-[24px] leading-none tracking-[-0.02em] text-[var(--text-main)]">
            Weekly Revenue
          </h2>
          <div className="mt-8 grid h-[240px] grid-cols-7 items-end gap-4 rounded-[18px] bg-[linear-gradient(to_bottom,transparent_0%,transparent_49%,rgba(215,193,158,0.18)_50%,transparent_51%)] px-2 pb-3 pt-4">
            {stats.weeklyRevenue.map((entry) => (
              <div key={entry.date} className="flex h-full flex-col justify-end gap-2 text-center">
                <div className="flex flex-1 items-end">
                  <div
                    className="w-full rounded-t-[10px] bg-[var(--accent)]"
                    style={{ height: `${(entry.revenue / 1800) * 100}%` }}
                  />
                </div>
                <span className="text-[13px] text-[var(--muted)]">{entry.date}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[20px] border border-[var(--line)] bg-white p-6">
          <h2 className="font-serif text-[24px] leading-none tracking-[-0.02em] text-[var(--text-main)]">
            Sales by Category
          </h2>
          <div className="mx-auto mt-10 grid h-[220px] w-[220px] place-items-center rounded-full border-[20px] border-[color:var(--accent)] border-t-[#7f4a1c] border-r-[#e7c77b] border-b-[#6c4424] border-l-[#ead1a5]">
            <div className="h-[118px] w-[118px] rounded-full bg-white" />
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-[14px] text-[var(--muted)]">
            {stats.salesByCategory.map((entry) => {
              const Icon = categoryIcons[entry.category] ?? MenuIcon;
              return (
                <span key={entry.category} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[var(--accent)]" />
                  <Icon className="h-4 w-4" />
                  <span>{entry.category}</span>
                </span>
              );
            })}
          </div>
        </section>
      </div>

      <section className="rounded-[20px] border border-[var(--line)] bg-white p-6">
        <h2 className="font-serif text-[24px] leading-none tracking-[-0.02em] text-[var(--text-main)]">
          Top Items Today
        </h2>
        <div className="mt-6 space-y-5">
          {stats.topItemsToday.map((item) => (
            <div key={item.name} className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-4">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#d7a04c] text-[15px] font-semibold text-white">
                {item.rank}
              </div>
              <div>
                <div className="text-[18px] font-semibold text-[var(--text-main)]">{item.name}</div>
                <div className="mt-2 h-2 rounded-full bg-[#eee1c8]">
                  <div className="h-2 rounded-full bg-[var(--accent)]" style={{ width: `${item.progress}%` }} />
                </div>
              </div>
              <div className="text-right">
                <div className="text-[14px] text-[#8d7a61]">{item.sold} sold</div>
                <div className="mt-1 text-[18px] font-semibold text-[var(--text-main)]">
                  {formatCurrency(item.revenue)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <section className="rounded-[18px] border border-[var(--line)] bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="text-[15px] font-semibold uppercase tracking-[0.18em] text-[#a88d71]">{title}</div>
        <Icon className="h-6 w-6 text-[#d18d35]" />
      </div>
      <div className="mt-8 text-[36px] font-bold leading-none text-[var(--text-main)]">{value}</div>
      <div className="mt-3 text-[16px] text-[#9a8060]">{subtitle}</div>
    </section>
  );
}
