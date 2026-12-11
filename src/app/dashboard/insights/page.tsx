 import { redirect } from "next/navigation";
 import { Role } from "@prisma/client";
 import type { Prisma } from "@prisma/client";
 import { currentUser, hasRole } from "@/lib/auth";
 import { prisma } from "@/lib/prisma";
 import { PageHeading } from "@/components/dashboard-shell";
 import { getDictionary, getLocale } from "@/i18n/config";
 import { formatMoney } from "@/lib/money";
 
 const MAX_POINTS = 30;
 
 function reportDate(value: string | undefined, fallback: Date, endOfDay = false): Date {
   if (!value) return fallback;
   const parsed = new Date(value);
   if (Number.isNaN(parsed.getTime())) return fallback;
   if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) parsed.setUTCHours(23, 59, 59, 999);
   return parsed;
 }
 
 export default async function InsightsPage({
   searchParams,
 }: {
   searchParams: Promise<{ from?: string; to?: string; interval?: string }>;
 }) {
   const user = await currentUser();
   if (!user) redirect("/login");
   if (!hasRole(user, Role.SELLER)) redirect("/");
 
   const params = await searchParams;
   const locale = await getLocale();
   const t = getDictionary(locale);
 
   const now = new Date();
   const from = reportDate(params.from, new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000));
   const to = reportDate(params.to, now, true);
   const interval = params.interval === "week" ? "week" : params.interval === "month" ? "month" : "day";
 
   const where: Prisma.OrderWhereInput = {
     createdAt: { gte: from, lte: to },
   };
 
   const orders = await prisma.order.findMany({
     where,
     orderBy: { createdAt: "asc" },
     select: {
       id: true,
       buyerId: true,
       buyerName: true,
       buyerEmail: true,
       total: true,
       currency: true,
       status: true,
       paid: true,
       createdAt: true,
       items: { select: { productId: true, productName: true, unitPrice: true, quantity: true } },
     },
   });
 
   // Group by currency
   const byCurrency = new Map<
     string,
     {
       orders: typeof orders;
       total: number;
       paid: number;
       unpaid: number;
       delivered: number;
       cancelled: number;
     }
   >();
   for (const o of orders) {
    const cur = o.currency ?? "USD";
     const entry = byCurrency.get(cur) || { orders: [], total: 0, paid: 0, unpaid: 0, delivered: 0, cancelled: 0 };
     entry.orders.push(o);
     const val = Number(o.total);
     entry.total += val;
     if (o.paid) entry.paid += val;
     else entry.unpaid += val;
     if (o.status === "CANCELLED") entry.cancelled += val;
     if (o.status === "DELIVERED") entry.delivered += val;
     byCurrency.set(cur, entry);
   }
 
   // Time series aggregation
   const buckets = new Map<
     string,
     { date: Date; total: number; count: number; paid: number; unpaid: number; newCustomers: number; returningCustomers: number }
   >();
   
   // Track unique customers for new vs returning
   const customerFirstOrder = new Map<string, Date>();
   for (const o of orders) {
    if (o.buyerId) {
      const existing = customerFirstOrder.get(o.buyerId);
      if (!existing || o.createdAt < existing) {
        customerFirstOrder.set(o.buyerId, o.createdAt);
      }
     }
   }
 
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
     const bucket = buckets.get(key) || { date: new Date(key), total: 0, count: 0, paid: 0, unpaid: 0, newCustomers: 0, returningCustomers: 0 };
     const val = Number(o.total);
     bucket.total += val;
     bucket.count += 1;
     if (o.paid) bucket.paid += val;
     else bucket.unpaid += val;
     
     // Check if this is customer's first order ever (new customer)
      const firstOrderDate = o.buyerId ? customerFirstOrder.get(o.buyerId) : undefined;
     if (firstOrderDate && firstOrderDate.getTime() === o.createdAt.getTime()) {
       bucket.newCustomers += 1;
     } else {
       bucket.returningCustomers += 1;
     }
     buckets.set(key, bucket);
   }
 
   const series = Array.from(buckets.values())
     .sort((a, b) => a.date.getTime() - b.date.getTime())
     .slice(-MAX_POINTS);
 
   // Top products by revenue
   const productRevenue = new Map<string, { name: string; revenue: number; count: number }>();
   for (const o of orders) {
     for (const item of o.items) {
        if (item.productId) {
          const entry = productRevenue.get(item.productId) || { name: item.productName, revenue: 0, count: 0 };
          entry.revenue += Number(item.unitPrice) * item.quantity;
          entry.count += item.quantity;
          productRevenue.set(item.productId, entry);
        }
     }
   }
   const topProducts = Array.from(productRevenue.entries())
     .sort((a, b) => b[1].revenue - a[1].revenue)
     .slice(0, 10);
 
   // Conversion funnel (simplified - based on orders vs visitors would need analytics)
   // We'll use order stages as proxy
   const totalOrders = orders.length;
   const confirmedOrders = orders.filter((o) => o.status !== "NOT_CONFIRMED").length;
   const paidOrders = orders.filter((o) => o.paid).length;
   const deliveredOrders = orders.filter((o) => o.status === "DELIVERED").length;
   const cancelledOrders = orders.filter((o) => o.status === "CANCELLED").length;
 
   // Repeat customer rate
   const uniqueCustomers = new Set(orders.map((o) => o.buyerId)).size;
   const customerOrderCounts = new Map<string, number>();
   for (const o of orders) {
      if (o.buyerId) {
        customerOrderCounts.set(o.buyerId, (customerOrderCounts.get(o.buyerId) || 0) + 1);
      }
   }
   const repeatCustomers = Array.from(customerOrderCounts.values()).filter((c) => c > 1).length;
   const repeatRate = uniqueCustomers > 0 ? ((repeatCustomers / uniqueCustomers) * 100).toFixed(1) : "0";
 
   // Checkout drop-off (orders not confirmed vs placed)
   const notConfirmed = orders.filter((o) => o.status === "NOT_CONFIRMED").length;
   const dropOffRate = totalOrders > 0 ? ((notConfirmed / totalOrders) * 100).toFixed(1) : "0";
 
   const chartWidth = Math.max(600, series.length * 40);
   const maxTotal = Math.max(...series.map((x) => x.total), 1);
 
   return (
     <>
       <PageHeading
         title={t.dashboard.insights || "Sales Insights"}
         description={t.dashboard.insightsDescription || "Conversion, repeat customers, top products, and checkout drop-off stages."}
       />
 
       {/* Date range & interval */}
       <form method="get" className="mb-6 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-4 sm:p-6">
         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
           <label>
             <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.shop.minPrice || "From"}</span>
             <input
               name="from"
               type="date"
               value={from.toISOString().split("T")[0]}
               className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
             />
           </label>
           <label>
             <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.shop.maxPrice || "To"}</span>
             <input
               name="to"
               type="date"
               value={to.toISOString().split("T")[0]}
               className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
             />
           </label>
           <label>
             <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">Interval</span>
             <select
               name="interval"
               value={interval}
               className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
             >
               <option value="day">Day</option>
               <option value="week">Week</option>
               <option value="month">Month</option>
             </select>
           </label>
           <div className="flex items-end">
             <button
               type="submit"
               className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-white transition hover:bg-[var(--color-primary-hover)] w-full"
             >
               {t.shop.applyFilters}
             </button>
           </div>
         </div>
       </form>
 
       {/* KPI Cards */}
       <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
         <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
           <p className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">{t.dashboard.totalOrders || "Total Orders"}</p>
           <p className="mt-2 text-2xl font-bold text-[var(--color-ink)]">{totalOrders}</p>
         </div>
         <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
           <p className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">{t.dashboard.uniqueCustomers || "Unique Customers"}</p>
           <p className="mt-2 text-2xl font-bold text-[var(--color-ink)]">{uniqueCustomers}</p>
         </div>
         <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
           <p className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">{t.dashboard.repeatRate || "Repeat Rate"}</p>
           <p className="mt-2 text-2xl font-bold text-[var(--color-ink)]">{repeatRate}%</p>
         </div>
         <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
           <p className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">{t.dashboard.dropOffRate || "Drop-off Rate"}</p>
           <p className="mt-2 text-2xl font-bold text-[var(--color-error)]">{dropOffRate}%</p>
         </div>
         <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
           <p className="text-xs font-semibold text-[var(--color-primary)] uppercase tracking-wider">{t.dashboard.totalRevenue || "Total Revenue"}</p>
           <p className="mt-2 text-2xl font-bold text-[var(--color-ink)]">
             {Array.from(byCurrency.entries())
                .map(([cur, data]) => formatMoney(data.total, cur ?? "USD"))
               .join(" / ")}
           </p>
         </div>
       </div>
 
       {/* Conversion Funnel */}
       <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5 mb-6">
         <h3 className="text-lg font-bold text-[var(--color-ink)] mb-4">{t.dashboard.conversionFunnel || "Conversion Funnel"}</h3>
         <div className="flex flex-col sm:flex-row gap-4">
           <FunnelStage
             label={t.dashboard.funnelOrdersPlaced || "Orders Placed"}
             value={totalOrders}
             total={totalOrders}
             color="var(--color-primary)"
           />
           <FunnelStage
             label={t.dashboard.funnelConfirmed || "Confirmed"}
             value={confirmedOrders}
             total={totalOrders}
             color="var(--color-info)"
           />
           <FunnelStage
             label={t.dashboard.funnelPaid || "Paid"}
             value={paidOrders}
             total={totalOrders}
             color="var(--color-success)"
           />
           <FunnelStage
             label={t.dashboard.funnelDelivered || "Delivered"}
             value={deliveredOrders}
             total={totalOrders}
             color="var(--color-primary)"
           />
           <FunnelStage
             label={t.dashboard.funnelCancelled || "Cancelled"}
             value={cancelledOrders}
             total={totalOrders}
             color="var(--color-warning)"
           />
         </div>
       </div>
 
       {/* Sales Trend Chart */}
       <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5 mb-6 overflow-x-auto">
         <h3 className="text-lg font-bold text-[var(--color-ink)] mb-4">{t.dashboard.salesTrend || "Sales Trend"}</h3>
         <div style={{"minWidth": chartWidth}}>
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
                   points={series
                     .map(
                       (s, i) =>
                         `${i * (chartWidth / (series.length - 1))} ${300 - (s.total / maxTotal) * 250}`
                     )
                     .join(" ")
                   }
                 />
                 <polyline
                   fill="url(#area-gradient)"
                   stroke="none"
                   points={`0,300 ${series
                     .map(
                       (s, i) =>
                         `${i * (chartWidth / (series.length - 1))} ${300 - (s.total / maxTotal) * 250}`
                     )
                     .join(" ")} ${chartWidth},300`}
                 />
                 {series.map((s, i) => (
                   <circle
                     key={i}
                     cx={i * (chartWidth / (series.length - 1))}
                     cy={300 - (s.total / maxTotal) * 250}
                     r="4"
                     fill="var(--color-primary)"
                   />
                 ))}
               </>
             )}
             {series.length === 0 && (
               <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="var(--color-muted)">
                 {t.dashboard.noOrders}
               </text>
             )}
           </svg>
           <div className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--color-muted)]">
             <span className="flex items-center gap-1">
               <span className="w-3 h-3 rounded-full bg-[var(--color-primary)]" /> Total
             </span>
           </div>
         </div>
       </div>
 
       {/* New vs Returning Customers Chart */}
       <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5 mb-6 overflow-x-auto">
         <h3 className="text-lg font-bold text-[var(--color-ink)] mb-4">{t.dashboard.customerAcquisition || "New vs Returning Customers"}</h3>
         <div style={{"minWidth": chartWidth}}>
           <svg width="100%" height="200" viewBox={`0 0 ${chartWidth} 200`} aria-label="Customer acquisition chart" role="img">
             {series.length > 1 && (
               <>
                 {series.map((s, i) => {
                   const x = i * (chartWidth / (series.length - 1));
                   const barWidth = Math.max(8, chartWidth / series.length * 0.8);
                   const maxCustomers = Math.max(...series.map((x) => x.newCustomers + x.returningCustomers), 1);
                   const newHeight = (s.newCustomers / maxCustomers) * 150;
                   const returningHeight = (s.returningCustomers / maxCustomers) * 150;
                   return (
                     <g key={i}>
                       <rect
                         x={x - barWidth / 2}
                         y={200 - newHeight - returningHeight}
                         width={barWidth}
                         height={newHeight}
                         fill="var(--color-primary)"
                         rx="2"
                       />
                       <rect
                         x={x - barWidth / 2}
                         y={200 - returningHeight}
                         width={barWidth}
                         height={returningHeight}
                         fill="var(--color-info)"
                         rx="2"
                       />
                     </g>
                   );
                 })}
               </>
             )}
             {series.length === 0 && (
               <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fill="var(--color-muted)">
                 {t.dashboard.noOrders}
               </text>
             )}
           </svg>
           <div className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--color-muted)]">
             <span className="flex items-center gap-1">
               <span className="w-3 h-3 rounded-full bg-[var(--color-primary)]" />{" "}
               {t.dashboard.newCustomers || "New"}
             </span>
             <span className="flex items-center gap-1">
               <span className="w-3 h-3 rounded-full bg-[var(--color-info)]" />{" "}
               {t.dashboard.returningCustomers || "Returning"}
             </span>
           </div>
         </div>
       </div>
 
       {/* Top Products */}
       <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
         <h3 className="text-lg font-bold text-[var(--color-ink)] mb-4">{t.dashboard.topProducts || "Top Products by Revenue"}</h3>
         {topProducts.length > 0 ? (
           <div className="overflow-x-auto">
             <table className="w-full text-sm">
               <thead>
                 <tr className="border-b border-[var(--color-border)]/25 text-left text-[var(--color-muted)]">
                   <th className="pb-2 font-medium">{t.dashboard.product || "Product"}</th>
                   <th className="pb-2 font-medium text-right">{t.dashboard.revenue || "Revenue"}</th>
                   <th className="pb-2 font-medium text-right">{t.dashboard.unitsSold || "Units Sold"}</th>
                 </tr>
               </thead>
               <tbody>
                 {topProducts.map(([id, data], index) => (
                   <tr key={id} className="border-b border-[var(--color-border)]/15">
                     <td className="py-3 font-medium">{index + 1}. {data.name}</td>
                     <td className="py-3 text-right">
                       {Array.from(byCurrency.entries())
                         .map(([cur]) => formatMoney(
                           data.revenue,
                            cur ?? "USD"
                         ))
                         .join(" / ")}
                     </td>
                     <td className="py-3 text-right">{data.count}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         ) : (
           <p className="text-[var(--color-muted)] text-center py-8">{t.dashboard.noOrders}</p>
         )}
       </div>
     </>
   );
 }
 
 function FunnelStage({
   label,
   value,
   total,
   color,
 }: {
   label: string;
   value: number;
   total: number;
   color: string;
 }) {
   const percent = total > 0 ? (value / total) * 100 : 0;
   return (
     <div className="flex-1 min-w-0 rounded-xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-4">
       <p className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wider">{label}</p>
       <p className="mt-2 text-3xl font-bold text-[var(--color-ink)]">{value}</p>
       <div className="mt-2 h-2 rounded-full bg-[var(--color-border)]/25 overflow-hidden">
         <div
           className="h-full rounded-full transition-all duration-500"
           style={{"width": `${percent}%`, "backgroundColor": color}}
         />
       </div>
       <p className="mt-1 text-xs text-[var(--color-muted)]">{percent.toFixed(1)}%</p>
     </div>
   );
 }
