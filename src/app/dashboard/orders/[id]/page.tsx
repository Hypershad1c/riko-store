import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/dashboard-shell";
import { formatMoney } from "@/lib/money";
import { DeliveryFileUpload, OrderStatusForm } from "@/components/order-actions";
import { OrderConversation } from "@/components/account-extras";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function StaffOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser(); if (!user) redirect("/login"); if (!hasRole(user, Role.SELLER)) redirect("/");
  const { id } = await params;
  const [order, messages, locale] = await Promise.all([
    prisma.order.findUnique({ where: { id }, include: { buyer: { select: { name: true, email: true } }, items: { include: { deliveredFiles: { orderBy: { createdAt: "asc" } } } } } }),
    prisma.orderMessage.findMany({ where: { orderId: id }, orderBy: { createdAt: "asc" }, include: { sender: { select: { id: true, name: true, role: true } } } }),
    getLocale(),
  ]);
  if (!order) notFound();
  const t = getDictionary(locale);
  const messageData = messages.map((message) => ({ id: message.id, body: message.body, createdAt: message.createdAt.toISOString(), senderName: message.sender?.name || "Team member", senderRole: message.sender?.role ?? null, mine: message.senderId === user.id }));
  return <><Link href="/dashboard/orders" className="text-sm text-[var(--color-primary)]">{t.common.back} {t.dashboard.allOrders}</Link><PageHeading eyebrow={t.dashboard.orderOperations} title={`Order ${order.id.slice(-9)}`} description={`${t.dashboard.orderDate} ${order.createdAt.toLocaleString()} · {t.dashboard.orderCustomer}: ${order.buyer?.name || order.buyerName || t.common.customer} (${order.buyer?.email || order.buyerEmail})`}/><div className="grid gap-5 lg:grid-cols-[1fr_360px]"><section className="space-y-4">{order.items.map((item) => <article key={item.id} className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5"><div className="flex justify-between gap-4"><div><h2 className="font-semibold">{item.productName} × {item.quantity}</h2><p className="mt-1 text-xs text-[var(--color-muted)]">{item.deliveryDays} {item.deliveryDays === 1 ? t.common.day : t.common.days} · {formatMoney(Number(item.unitPrice), order.currency)} {t.shop.each}</p></div><p className="font-semibold">{formatMoney(Number(item.unitPrice) * item.quantity, order.currency)}</p></div><div className="mt-4 border-t border-[var(--color-border)]/20 pt-3"><p className="text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">{t.dashboard.privateFiles}</p>{item.deliveredFiles.length ? item.deliveredFiles.map((file) => <a key={file.id} href={`/api/account/orders/${order.id}/files/${file.id}`} className="mt-2 block text-sm text-[var(--color-primary)] underline">{file.originalName}</a>) : <p className="mt-2 text-xs text-[var(--color-muted)]">{t.dashboard.noFiles}</p>}<DeliveryFileUpload orderId={order.id} itemId={item.id}/></div></article>)}</section><aside className="space-y-4"><OrderStatusForm orderId={order.id} status={order.status} paid={order.paid}/><section className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5"><h2 className="font-semibold">{t.dashboard.orderSummary}</h2><dl className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><dt>{t.common.subtotal}</dt><dd>{formatMoney(Number(order.subtotal), order.currency)}</dd></div><div className="flex justify-between"><dt>{t.common.discount}</dt><dd>−{formatMoney(Number(order.discount), order.currency)}</dd></div><div className="flex justify-between border-t border-[var(--color-border)]/20 pt-3 font-bold"><dt>{t.common.total}</dt><dd>{formatMoney(Number(order.total), order.currency)}</dd></div></dl>{order.requirements && <div className="mt-4 border-t border-[var(--color-border)]/20 pt-4"><p className="text-xs font-bold uppercase text-[var(--color-muted)]">{t.dashboard.orderRequirements}</p><p className="mt-2 whitespace-pre-wrap text-sm">{order.requirements}</p></div>}</section></aside></div><OrderConversation dictionary={t} orderId={order.id} initialMessages={messageData}/></>;
}