import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { StoreHeader, formatMoney } from "@/components/storefront";

export default async function AccountPage() {
  const user = await currentUser(); if (!user) redirect("/login?next=%2Faccount"); if (user.role !== Role.CLIENT) redirect("/dashboard");
  const [settings, orders] = await Promise.all([getStoreSettings(), prisma.order.findMany({ where: { buyerId: user.id }, orderBy: { createdAt: "desc" }, include: { items: true } })]);
  return <main className="min-h-screen bg-[var(--background)]"><StoreHeader storeName={settings.storeName}/><div className="mx-auto max-w-5xl px-5 py-10"><p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--color-primary)]">Your account</p><h1 className="mt-2 text-4xl font-bold text-[var(--color-ink)]">Order history</h1><p className="mt-2 text-sm text-[var(--color-muted)]">Track your services and download completed work.</p><div className="mt-5 flex flex-wrap gap-3"><a href="/account/wishlist" className="rounded-xl border border-[var(--color-border)]/40 px-4 py-2.5 text-sm font-semibold">Wishlist</a><a href="/account/settings" className="rounded-xl border border-[var(--color-border)]/40 px-4 py-2.5 text-sm font-semibold">Account and data</a></div><div className="mt-8 space-y-4">{orders.length ? orders.map((order) => <Link key={order.id} href={`/account/orders/${order.id}`} className="block rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5 transition hover:shadow-lg"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-semibold text-[var(--color-ink)]">Order {order.id}</p><p className="mt-1 text-xs text-[var(--color-muted)]">{order.createdAt.toLocaleDateString()} · {order.items.map((item) => item.productName).join(", ")}</p></div><div className="text-right"><p className="font-bold">{formatMoney(Number(order.total), order.currency)}</p><p className="mt-1 text-xs text-[var(--color-muted)]">{order.status.replaceAll("_", " ")} · {order.paid ? "Paid" : "Unpaid"}</p></div></div></Link>) : <div className="rounded-2xl border border-dashed border-[var(--color-border)]/40 bg-[var(--surface)] p-10 text-center"><h2 className="font-semibold">No orders yet</h2><Link href="/services" className="mt-3 inline-block text-sm text-[var(--color-primary)]">Browse services</Link></div>}</div></div></main>;
}
