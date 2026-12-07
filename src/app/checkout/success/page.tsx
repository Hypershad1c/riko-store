import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { StoreHeader } from "@/components/storefront";
import { formatMoney } from "@/lib/money";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function CheckoutSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== Role.CLIENT) redirect("/dashboard");
  const { order: orderId } = await searchParams;
  const [settings, order, locale] = await Promise.all([
    getStoreSettings(),
    orderId ? prisma.order.findFirst({ where: { id: orderId, buyerId: user.id }, select: { id: true, status: true, total: true, currency: true, items: { select: { productName: true, quantity: true } } } }) : null,
    getLocale(),
  ]);
  if (!order) redirect("/services");
  const t = getDictionary(locale);
  return <main className="min-h-screen bg-[var(--background)]"><StoreHeader storeName={settings.storeName}/><div className="mx-auto max-w-2xl px-5 py-20"><section className="rounded-3xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12"><span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-3xl text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200">✓</span><p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-[var(--color-primary)]">{t.storefront.orderConfirmation}</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-ink)]">{t.storefront.thanksOrder}</h1><p className="mt-3 text-sm leading-6 text-[var(--color-muted)]">{t.storefront.orderAwaitingConfirmation}</p><div className="mt-7 rounded-2xl bg-[var(--background)] p-5 text-left"><div className="flex justify-between gap-4 text-sm"><span className="text-[var(--color-muted)]">{t.accountPage.orderReference}</span><code className="font-semibold">{order.id}</code></div><div className="mt-3 flex justify-between text-sm"><span className="text-[var(--color-muted)]">{t.common.status}</span><span className="font-semibold">{order.status.replaceAll("_", " ")}</span></div><ul className="mt-4 space-y-2 border-t border-[var(--color-border)]/20 pt-4 text-sm">{order.items.map((item, index) => <li key={`${item.productName}-${index}`} className="flex justify-between"><span>{item.productName} × {item.quantity}</span></li>)}</ul><div className="mt-4 flex justify-between border-t border-[var(--color-border)]/20 pt-4 font-bold"><span>{t.common.total}</span><span>{formatMoney(Number(order.total), order.currency)}</span></div></div><Link href="/services" className="mt-7 inline-flex rounded-xl bg-[var(--color-primary)] px-6 py-3 font-semibold text-white">{t.storefront.exploreServices}</Link></section></div></main>;
}
