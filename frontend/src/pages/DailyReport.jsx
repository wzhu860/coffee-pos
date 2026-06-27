import { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import { formatCurrency } from '../utils/format';
import { CoffeeMarkIcon, FoodIcon, JuiceIcon, CakeIcon, TeaIcon, PrinterIcon } from '../components/Icons';
import { downloadDailyReportPdf, getDailyReport } from '../api/client';

const categoryIcons = {
  Coffee: CoffeeMarkIcon,
  Food: FoodIcon,
  Juice: JuiceIcon,
  Cake: CakeIcon,
  Tea: TeaIcon,
};

export default function DailyReportPage() {
  const [selectedDate, setSelectedDate] = useState('2026-06-19');
  const [dailyReport, setDailyReport] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const maxCategoryPcs = dailyReport?.byCategory?.reduce((max, entry) => Math.max(max, entry.pcs ?? 0), 0) ?? 0;

  useEffect(() => {
    let active = true;
    getDailyReport(selectedDate)
      .then((data) => {
        if (active && data) {
          setDailyReport(data);
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : 'Failed to load report');
        }
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  async function handleExport() {
    try {
      const pdfBlob = await downloadDailyReportPdf(selectedDate);
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `daily-report-${selectedDate}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to export PDF');
    }
  }

  return (
    <PageShell
      title="Daily Report"
      subtitle="Performance summary for selected date"
      action={
        <div className="flex flex-wrap items-center justify-end gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => {
              setDailyReport(null);
              setSelectedDate(event.target.value);
            }}
            className="w-[200px] rounded-[14px] border border-[var(--line)] bg-white px-4 py-3 text-[16px] outline-none"
          />
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[var(--sidebar)] px-5 py-3 text-[16px] font-semibold text-white"
          >
            <PrinterIcon className="h-5 w-5" />
            Download PDF
          </button>
        </div>
      }
    >
      {errorMessage ? (
        <div className="rounded-[16px] border border-[#e8c3c3] bg-[#fff5f5] px-4 py-3 text-[15px] text-[#8f3a3a]">
          {errorMessage}
        </div>
      ) : null}

      {!dailyReport ? (
        <div className="rounded-[18px] border border-[var(--line)] bg-white px-6 py-8 text-[16px] text-[var(--muted)]">
          Loading report…
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric title="Total Revenue" value={formatCurrency(dailyReport.totalRevenue)} />
            <Metric title="Total Orders" value={String(dailyReport.totalOrders)} />
            <Metric title="Avg Order Value" value={formatCurrency(dailyReport.avgOrderValue)} />
            <Metric title="Items Sold" value={String(dailyReport.itemsSold)} />
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <section className="rounded-[20px] border border-[var(--line)] bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif text-[24px] leading-none tracking-[-0.02em] text-[var(--text-main)]">
                  Hourly Revenue
                </h2>
                <div className="text-[13px] text-[var(--muted)]">8:00 – 20:00</div>
              </div>
              <div className="mt-6 overflow-x-auto">
                <div className="min-w-[760px]">
                  <div className="grid h-[280px] grid-cols-[repeat(13,minmax(0,1fr))] items-end gap-3 rounded-[18px] border border-dashed border-[#eadbc4] px-4 pb-4 pt-4">
                    {dailyReport.hourlyRevenue.map((entry) => (
                      <div key={entry.hour} className="flex h-full flex-col justify-end gap-2 text-center">
                        <div className="flex flex-1 items-end">
                          <div
                            className="w-full rounded-t-[12px] bg-[var(--accent)]"
                            style={{ height: `${Math.max(4, (entry.revenue / 450) * 100)}%` }}
                          />
                        </div>
                        <span className="text-[12px] text-[var(--muted)]">{entry.hour}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[20px] border border-[var(--line)] bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif text-[24px] leading-none tracking-[-0.02em] text-[var(--text-main)]">
                  By Category
                </h2>
                <div className="text-[13px] text-[var(--muted)]">Revenue share</div>
              </div>
              <div className="mt-6 space-y-5">
                {dailyReport.byCategory.map((entry) => {
                  const Icon = categoryIcons[entry.category] ?? CoffeeMarkIcon;
                  return (
                    <div key={entry.category}>
                      <div className="flex flex-wrap items-center justify-between gap-3 text-[18px]">
                        <span className="flex items-center gap-2 font-semibold text-[var(--text-main)]">
                          <Icon className="h-5 w-5 text-[#9d784d]" />
                          {entry.category}
                        </span>
                        <span className="text-[17px] text-[var(--text-main)]">
                          {formatCurrency(entry.revenue)} ({entry.pcs} pcs)
                        </span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-[#ece0c9]">
                        <div
                          className="h-2 rounded-full bg-[var(--accent)]"
                          style={{
                            width:
                              maxCategoryPcs > 0
                                ? `${Math.max(8, Math.min(100, (entry.pcs / maxCategoryPcs) * 100))}%`
                                : '8%',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <section className="rounded-[20px] border border-[var(--line)] bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-serif text-[24px] leading-none tracking-[-0.02em] text-[var(--text-main)]">
                Staff Performance
              </h2>
              <div className="text-[13px] text-[var(--muted)]">{dailyReport.staffPerformance.length} staff</div>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {dailyReport.staffPerformance.map((staff) => (
                <div key={staff.staffName} className="rounded-[18px] bg-[#efe4cf] p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[20px] font-semibold text-[var(--text-main)]">{staff.staffName}</div>
                      <div className="mt-1 text-[16px] text-[#967b5c]">{staff.orders} orders</div>
                    </div>
                    <div className="text-[20px] font-semibold text-[var(--accent)]">
                      {formatCurrency(staff.revenue)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </PageShell>
  );
}

function Metric({ title, value }) {
  return (
    <section className="rounded-[18px] border border-[var(--line)] bg-white p-6 text-center">
      <div className="text-[15px] font-semibold uppercase tracking-[0.18em] text-[#a58a71]">{title}</div>
      <div className="mt-6 text-[42px] font-bold leading-none text-[#d18b36]">{value}</div>
    </section>
  );
}
