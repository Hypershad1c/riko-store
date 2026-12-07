import Link from "next/link";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/dashboard-shell";
import { getDictionary, getLocale } from "@/i18n/config";

function Icon({ kind }: { kind: "box" | "orders" | "pending" }) {
  if (kind === "box") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z" /><path d="m3.5 7.7 8.5 4.5 8.5-4.5M12 12.2V21" /></svg>;
  if (kind === "pending") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.2 2" /></svg>;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M6 3h12a2 2 0 0 1 2 2v16H4V5a2 2 0 0 1 2-2Z" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>;
}

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.SELLER)) redirect("/");
  const [products, orders, pendingOrders, recentOrders, locale] = await Promise.all([
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "NOT_CONFIRMED" } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { buyer: { select: { name: true, email: true } }, items: { select: { id: true } } },
    }),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  const firstName = user.name?.trim().split(/\s+/)[0];
  const metrics = [
    { label: t.dashboard.productsCard, value: products, note: t.dashboard.catalogManagement, href: "/dashboard/products", icon: "box" as const, tone: "green" },
    { label: t.dashboard.allOrders, value: orders, note: t.dashboard.orderDescription, href: "/dashboard/orders", icon: "orders" as const, tone: "blue" },
    { label: t.dashboard.needConfirmation, value: pendingOrders, note: t.dashboard.orderOperations, href: "/dashboard/orders", icon: "pending" as const, tone: "amber" },
  ];
  const statusText = {
    NOT_CONFIRMED: t.order.notConfirmed,
    CONFIRMED: t.order.confirmed,
    DELIVERED: t.order.delivered,
    REFUSE_DELIVERY: t.order.refuseDelivery,
    CANCELLED: t.order.cancelled,
  } as const;

  return (
    <>
      <PageHeading eyebrow={t.dashboard.overview} title={`${t.dashboard.greeting}${firstName ? `, ${firstName}` : ""}`} description={t.dashboard.overviewDescription}
        action={<Link href="/dashboard/orders" className="dashboard-heading-button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>{t.dashboard.allOrders}</Link>}
      />

      <section className="dashboard-metric-grid" aria-label={t.dashboard.overview}>
        {metrics.map((metric, index) => (
          <Link key={metric.label} href={metric.href} className={`dashboard-metric-card tone-${metric.tone}`} style={{ "--metric-index": index } as React.CSSProperties}>
            <div className="dashboard-metric-top"><span className="dashboard-metric-icon"><Icon kind={metric.icon} /></span><span className="dashboard-metric-arrow" aria-hidden="true">↗</span></div>
            <p className="dashboard-metric-value">{metric.value.toLocaleString(locale)}</p>
            <p className="dashboard-metric-label">{metric.label}</p>
            <p className="dashboard-metric-note">{metric.note}</p>
          </Link>
        ))}
      </section>

      <section className="dashboard-panel dashboard-recent-panel">
        <div className="dashboard-panel-heading">
          <div><p className="dashboard-panel-kicker">{t.dashboard.orderOperations}</p><h2>{t.dashboard.orders}</h2><p>{t.dashboard.orderDescription}</p></div>
          <Link href="/dashboard/orders" className="dashboard-panel-link">{t.common.view}<span aria-hidden="true">↗</span></Link>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-orders-table">
            <thead><tr><th>{t.dashboard.orderCustomer}</th><th>{t.dashboard.orderServices}</th><th>{t.dashboard.orderStatus}</th><th>{t.dashboard.orderPayment}</th><th>{t.dashboard.orderDate}</th><th><span className="sr-only">{t.common.actions}</span></th></tr></thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td><span className="dashboard-order-customer">{order.buyer?.name || order.buyerName || t.common.customer}</span><span className="dashboard-order-email">{order.buyer?.email || order.buyerEmail}</span></td>
                  <td><span className="dashboard-order-count">{order.items.length}</span></td>
                  <td><span className={`dashboard-order-status status-${order.status.toLowerCase()}`}><i />{statusText[order.status]}</span></td>
                  <td><span className={`dashboard-payment-status ${order.paid ? "is-paid" : "is-unpaid"}`}>{order.paid ? t.order.paid : t.order.unpaid}</span></td>
                  <td className="dashboard-order-date">{new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(order.createdAt)}</td>
                  <td><Link href={`/dashboard/orders/${order.id}`} className="dashboard-row-action">{t.common.view}<span aria-hidden="true">→</span></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!recentOrders.length && <p className="dashboard-empty-orders">{t.dashboard.noOrders}</p>}
        </div>
      </section>

      <div className="dashboard-quick-grid">
        <section className="dashboard-quick-card">
          <div className="dashboard-quick-symbol"><Icon kind="box" /></div>
          <div><h2>{t.dashboard.catalogManagement}</h2><p>{t.dashboard.productsDescription}</p></div>
          <Link href="/dashboard/products" aria-label={t.dashboard.products}>{t.common.view}<span aria-hidden="true">↗</span></Link>
        </section>
        {hasRole(user, Role.ADMIN) && <section className="dashboard-quick-card">
          <div className="dashboard-quick-symbol quick-settings"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 3-1.7-.7a7.5 7.5 0 0 1-1.5.9l-.3 1.8h-3.4l-.3-1.8a7.5 7.5 0 0 1-1.5-.9l-1.7.7-1.8-3 .1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3v-3.5h1.7a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-3 1.7.7a7.5 7.5 0 0 1 1.5-.9l.3-1.8h3.4l.3 1.8a7.5 7.5 0 0 1 1.5.9l1.7-.7 1.8 3-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1H21v3.5h-1.7a1.7 1.7 0 0 0-1.5 1Z" /></svg></div>
          <div><h2>{t.dashboard.storeSettings}</h2><p>{t.dashboard.brandCurrency}</p></div>
          <Link href="/dashboard/settings" aria-label={t.dashboard.settings}>{t.common.view}<span aria-hidden="true">↗</span></Link>
        </section>}
      </div>
    </>
  );
}
