import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import type { Prisma } from "@prisma/client";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/dashboard-shell";
import { getDictionary, getLocale } from "@/i18n/config";
import { formatMoney } from "@/lib/money";

const MAX_POINTS = 30;

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; interval?: string; customer?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.SELLER)) redirect("/");

  const params = await searchParams;
  const locale = await getLocale();
  const t = getDictionary(locale);

  const from = params.from ? new Date(params.from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = params.to ? new Date(params.to) : new Date();
  const interval = params.interval === "week" ? "week" : params.interval === "month" ? "month" : "day";
  const customer = params.customer?.trim().slice(0, 100) || "";

  const where: Prisma.OrderWhereInput = {
    createdAt: { gte: from, lte: to },
  };
  if (customer) {
    where.OR = [
      { buyerName: { contains: customer, mode: "insensitive" } },
      { buyerEmail: { contains: customer, mode: "insensitive" } },
    ];
  }

  const [orders, products] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "asc" },
      select: { id: true, total: true, currency: true, status: true, paid: true, createdAt: true },
    }),
    prisma.product.count({ where: { deletedAt: null } }),
  ]);

  // Group by currency
  const byCurrency = new Map<string, { orders: typeof orders; total: number; paid: number; unpaid: number; cancelled: number; delivered: number }>();
  for (const o of orders) {
    const cur = o.currency || "USD";
    const entry = byCurrency.get(cur) || { orders: [], total: 0, paid: 0, unpaid: 0, cancelled: 0, delivered: 0 };
    entry.orders.push(o);
    const val = Number(o.total);
    entry.total += val;
    if (o.paid) entry.paid += val; else entry.unpaid += val;
    if (o.status === "CANCELLED") entry.cancelled += val;
    if (o.status === "DELIVERED") entry.delivered += val;
    byCurrency.set(cur, entry);
  }

  // Time series aggregation
  const buckets = new Map<string, { date: Date; total: number; count: number; paid: number; unpaid: number }>();
  for (const o of orders) {
    let key: string;
    const d = new Date(o.createdAt);
    if (interval === "week") {
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      weekStart.setHours(0, 0, 0, 0);
      key = weekStart.toISOString().split("T")[0];
    } else if (interval === "month") {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
    } else {
      key = d.toISOString().split("T")[0];
    }
    const bucket = buckets.get(key) || { date: new Date(key), total: 0, count: 0, paid: 0, unpaid: 0 };
    const val = Number(o.total);
    bucket.total += val;
    bucket.count += 1;
    if (o.paid) bucket.paid += val; else bucket.unpaid += val;
    buckets.set(key, bucket);
  }

  const series = Array.from(buckets.values()).sort((a, b) => a.date.getTime() - b.date.getTime()).slice(-MAX_POINTS);

  // CSV export
  function exportCSV() {
    const rows = [
      [t.shop.date, t.shop.total, t.shop.services, t.order.paid, t.order.unpaid].join(","),
      ...series.map(s => [s.date.toISOString().split("T")[0], s.total.toFixed(2), s.count, s.paid.toFixed(2), s.unpaid.toFixed(2)].join(",")),
    ];
    const csv = rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `report-${from.toISOString().split("T")[0]}-${to.toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const chartWidth = Math.max(600, series.length * 40);
  const maxTotal = Math.max(...series.map(x => x.total), 1);

  return (
    <>
      <PageHeading title={t.dashboard.reports || "Store Reports"} description={t.dashboard.reportsDescription || "Sales trends and order volume by currency."} />

      {/* Date range & interval */}
      <form method="get" className="mb-6 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.shop.minPrice || "From"}</span>
            <input name="from" type="date" value={from.toISOString().split("T")[0]} className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]" />
          </label>
          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.shop.maxPrice || "To"}</span>
            <input name="to" type="date" value={to.toISOString().split("T")[0]} className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]" />
          </label>
          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">Interval</span>
            <select name="interval" value={interval} className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]">
              <option value="day">Day</option>
              <option value="week">Week</option>
              <option value="month">Month</option>
            </select>
          </label>
          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.dashboard.orderCustomer}</span>
            <input name="customer" type="search" value={customer} placeholder={t.dashboard.orderCustomer} className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]" />
          </label>
          <div className="flex items-end">
            <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-white transition hover:bg-[var(--color-primary-hover)] w-full">{t.shop.applyFilters}</button>
          </div>
        </div>
      </form>

      {/* Currency summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6" aria-label="Currency totals">
        {Array.from(byCurrency.entries()).map(([currency, data]) => (
          <div key={currency} className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
            <p className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">{currency}</p>
            <p className="mt-2 text-2xl font-bold text-[var(--color-ink)]">{formatMoney(data.total, currency)}</p>
            <div className="mt-3 grid gap-2 text-xs">
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">{t.order.paid}</span><span className="font-medium text-[var(--color-success)]">{formatMoney(data.paid, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">{t.order.unpaid}</span><span className="font-medium text-[var(--color-error)]">{formatMoney(data.unpaid, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">{t.order.delivered}</span><span className="font-medium">{formatMoney(data.delivered, currency)}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-muted)]">{t.order.cancelled}</span><span className="font-medium text-[var(--color-warning)]">{formatMoney(data.cancelled, currency)}</span></div>
            </div>
          </div>
        ))}
        {byCurrency.size === 0 && (
          <div className="col-span-full rounded-2xl border-2 border-dashed border-[var(--color-border)]/40 bg-[var(--surface)] p-10 text-center text-[var(--color-muted)]">
            {t.dashboard.noOrders}
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5 overflow-x-auto">
        <h3 className="text-lg font-bold text-[var(--color-ink)] mb-4">{t.dashboard.salesTrend || "Sales Trend"}</h3>
        <div style={{ minWidth: chartWidth }}>
          <svg width="100%" height="300" viewBox={`0 0 ${chartWidth} 300`} aria-label="Sales trend chart" role="img">
            {series.length > 1 && (
              <>
                <defs>
                  <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polyline
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="2"
                  points={series.map((s, i) => `${i * (chartWidth / (series.length - 1))} ${300 - (s.total / maxTotal) * 250}`).join(" ")}
                />
                <polyline
                  fill="url(#area-gradient)"
                  stroke="none"
                  points={`0,300 ${series.map((s, i) => `${i * (chartWidth / (series.length - 1))} ${300 - (s.total / maxTotal) * 250}`).join(" ")} ${chartWidth},300`}
                />
                {series.map((s, i) => (
                  <circle key={i} cx={i * (chartWidth / (series.length - 1))} cy={300 - (s.total / maxTotal) * 250} r="4" fill="var(--color-primary)" />
                ))}
              </>
            )}
            {series.length === 0 && (
              <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="var(--color-muted)">{t.dashboard.noOrders}</text>
            )}
          </svg>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--color-muted)]">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[var(--color-primary)]" /> Total</span>
          </div>
        </div>
      </div>

      {/* CSV Export */}
      <div className="mt-6 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[var(--color-ink)]">{t.shop.export || "Export Data"}</h3>
            <p className="text-sm text-[var(--color-muted)]">{t.shop.exportDescription || "Download the current filtered order data as CSV."}</p>
          </div>
          <button
            onClick={exportCSV}
            className="rounded-xl border border-[var(--color-border)]/40 px-5 py-2.5 font-semibold text-[var(--color-muted)] transition hover:text-[var(--color-ink)] hover:border-[var(--color-primary)]"
          >
            {t.shop.export || "Download CSV"}
          </button>
        </div>
      </div>
    </>
  );
}
