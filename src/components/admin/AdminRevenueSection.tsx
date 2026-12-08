import { getAdminRevenueStats } from "@/lib/services/stats.service";
import { formatCurrency } from "@/lib/pricing";

export default async function AdminRevenueSection() {
  const revenue = await getAdminRevenueStats();

  const cards = [
    {
      label: "Today's Revenue",
      value: revenue.today,
      sub: "Since 00:00 today",
    },
    {
      label: "Yesterday's Revenue",
      value: revenue.yesterday,
      sub: "Previous full day",
    },
    {
      label: "This Week's Revenue",
      value: revenue.thisWeek,
      sub: "Monday 00:00 to now",
    },
    {
      label: "Last Week's Revenue",
      value: revenue.lastWeek,
      sub: "Previous Mon–Sun",
    },
    {
      label: "This Month",
      value: revenue.thisMonth,
      sub: "Month to date",
    },
    {
      label: "Total Net Revenue",
      value: revenue.totalRevenue,
      sub: "Sales minus refunds",
    },
  ];

  const maxDayAmount = Math.max(
    1,
    ...revenue.dailyLast7Days.map((d: { amount: number }) => Math.abs(d.amount))
  );

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">
          Revenue Ledger (Delivered Sales &amp; Refunds)
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {card.label}
            </p>
            <p
              className={`mt-2 text-2xl font-extrabold ${
                card.value < 0 ? "text-rose-600" : "text-slate-900"
              }`}
            >
              {formatCurrency(card.value)}
            </p>
            <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
          </div>
        ))}
      </div>

      {revenue.dailyLast7Days.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-bold text-slate-900">
            Last 7 Days Revenue Activity
          </h3>
          <div className="flex items-end gap-3 h-36">
            {revenue.dailyLast7Days.map(
              (day: { date: string; amount: number }) => {
                const heightPct = Math.max(
                  8,
                  Math.round((Math.abs(day.amount) / maxDayAmount) * 100)
                );
                return (
                  <div
                    key={day.date}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <span className="text-[11px] font-semibold text-slate-700">
                      {formatCurrency(day.amount)}
                    </span>
                    <div className="flex w-full flex-1 items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full max-w-10 rounded-t-lg ${
                          day.amount < 0 ? "bg-rose-500" : "bg-indigo-600"
                        }`}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}
    </section>
  );
}
