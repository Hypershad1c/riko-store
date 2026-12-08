import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Prisma, Role } from "@prisma/client";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/dashboard-shell";
import { formatMoney } from "@/lib/money";
import { DeliveryFileUpload, OrderStatusForm } from "@/components/order-actions";
import { OrderConversation } from "@/components/account-extras";
import { getDictionary, getLocale } from "@/i18n/config";
import { OrderActivityTimeline } from "@/components/order-activity-timeline";

export default async function StaffOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.SELLER)) redirect("/");

  const { id } = await params;
  const [order, locale] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: {
        buyer: { select: { name: true } },
        items: { include: { deliveredFiles: { orderBy: { createdAt: "asc" } } } },
        messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { id: true, name: true, role: true } } } },
      },
    }),
    getLocale(),
  ]);
  if (!order) notFound();

  const t = getDictionary(locale);
  const customerWhere: Prisma.OrderWhereInput = order.buyerId
    ? {
        OR: [
          { buyerId: order.buyerId },
          { buyerId: null, buyerEmail: { equals: order.buyerEmail, mode: "insensitive" } },
        ],
      }
    : { buyerEmail: { equals: order.buyerEmail, mode: "insensitive" } };

  const [customerOrderCount, customerHistory] = await Promise.all([
    prisma.order.count({ where: customerWhere }),
    prisma.order.findMany({
      where: customerWhere,
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, status: true, total: true, currency: true, createdAt: true },
    }),
  ]);

  const messageData = order.messages.map((message) => ({
    id: message.id,
    body: message.body,
    createdAt: message.createdAt.toISOString(),
    senderName: message.sender?.name || "Team member",
    senderRole: message.sender?.role ?? null,
    mine: message.senderId === user.id,
  }));
  const statusLabels: Record<string, string> = {
    NOT_CONFIRMED: t.order.notConfirmed,
    CONFIRMED: t.order.confirmed,
    DELIVERED: t.order.delivered,
    REFUSE_DELIVERY: t.order.refuseDelivery,
    CANCELLED: t.order.cancelled,
  };

  return (
    <>
      <Link href="/dashboard/orders" className="text-sm text-[var(--color-primary)]">
        {t.common.back} {t.dashboard.allOrders}
      </Link>
      <PageHeading
        eyebrow={t.dashboard.orderOperations}
        title={`Order ${order.id.slice(-9)}`}
        description={`${t.dashboard.orderDate} ${order.createdAt.toLocaleString(locale)} · ${t.dashboard.orderCustomer}: ${order.buyer?.name || order.buyerName || t.common.customer}`}
      />

      <section className="mb-5 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5" aria-labelledby="customer-history-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="customer-history-title" className="font-semibold text-[var(--color-ink)]">{t.dashboard.customerHistory}</h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              {t.dashboard.lifetimeOrders}: {customerOrderCount}
              {customerOrderCount > 1 && <span className="ml-2 rounded-full bg-[var(--color-success)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--color-success)]">{t.dashboard.returningCustomer}</span>}
            </p>
          </div>
        </div>
        {customerHistory.length ? (
          <ul className="mt-4 divide-y divide-[var(--color-border)]/20">
            {customerHistory.map((historyOrder) => (
              <li key={historyOrder.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Link href={`/dashboard/orders/${historyOrder.id}`} className="font-semibold text-[var(--color-primary)] hover:underline">
                    #{historyOrder.id.slice(-9)}
                  </Link>
                  <span className="text-[var(--color-muted)]">{historyOrder.createdAt.toLocaleDateString(locale)}</span>
                  <span className="text-[var(--color-muted)]">{statusLabels[historyOrder.status] || historyOrder.status}</span>
                </div>
                <span className="font-medium">{formatMoney(Number(historyOrder.total), historyOrder.currency)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-[var(--color-muted)]">{t.dashboard.noOrders}</p>
        )}
        {customerOrderCount > customerHistory.length && (
          <p className="mt-2 text-xs text-[var(--color-muted)]">{t.dashboard.historyLimit}</p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          {order.items.map((item) => (
            <article key={item.id} className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
              <div className="flex justify-between gap-4">
                <div>
                  <h2 className="font-semibold">{item.productName} × {item.quantity}</h2>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">{item.deliveryDays} {item.deliveryDays === 1 ? t.common.day : t.common.days} · {formatMoney(Number(item.unitPrice), order.currency)} {t.shop.each}</p>
                </div>
                <p className="font-semibold">{formatMoney(Number(item.unitPrice) * item.quantity, order.currency)}</p>
              </div>
              <div className="mt-4 border-t border-[var(--color-border)]/20 pt-3">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">{t.dashboard.privateFiles}</p>
                {item.deliveredFiles.length ? item.deliveredFiles.map((file) => (
                  <a key={file.id} href={`/api/account/orders/${order.id}/files/${file.id}`} className="mt-2 block text-sm text-[var(--color-primary)] underline">{file.originalName}</a>
                )) : <p className="mt-2 text-xs text-[var(--color-muted)]">{t.dashboard.noFiles}</p>}
                <DeliveryFileUpload orderId={order.id} itemId={item.id} />
              </div>
            </article>
          ))}
        </section>
        <aside className="space-y-4">
          <OrderStatusForm orderId={order.id} status={order.status} paid={order.paid} />
          <section className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
            <h2 className="font-semibold">{t.dashboard.orderSummary}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt>{t.common.subtotal}</dt><dd>{formatMoney(Number(order.subtotal), order.currency)}</dd></div>
              <div className="flex justify-between"><dt>{t.common.discount}</dt><dd>−{formatMoney(Number(order.discount), order.currency)}</dd></div>
              <div className="flex justify-between border-t border-[var(--color-border)]/20 pt-3 font-bold"><dt>{t.common.total}</dt><dd>{formatMoney(Number(order.total), order.currency)}</dd></div>
            </dl>
            {order.requirements && (
              <div className="mt-4 border-t border-[var(--color-border)]/20 pt-4">
                <p className="text-xs font-bold uppercase text-[var(--color-muted)]">{t.dashboard.orderRequirements}</p>
                <p className="mt-2 whitespace-pre-wrap text-sm">{order.requirements}</p>
              </div>
            )}
          </section>
        </aside>
      </div>
      <OrderConversation dictionary={t} orderId={order.id} initialMessages={messageData} />
      <section className="mt-8" aria-labelledby="activity-timeline-title">
        <h2 id="activity-timeline-title" className="mb-4 font-semibold text-[var(--color-ink)]">{t.dashboard.activityTimeline}</h2>
        <OrderActivityTimeline orderId={order.id} dictionary={t} locale={locale} />
      </section>
    </>
  );
}
