import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { Footer, StoreHeader, formatMoney } from "@/components/storefront";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function AccountPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=%2Faccount");
  if (user.role !== Role.CLIENT) redirect("/dashboard");
  const [settings, orders, locale] = await Promise.all([
    getStoreSettings(),
    prisma.order.findMany({ where: { buyerId: user.id }, orderBy: { createdAt: "desc" }, include: { items: true } }),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  return (
    <main className="store-page min-h-screen bg-background">
      <StoreHeader storeName={settings.storeName} />
      <div className="store-route-content mx-auto max-w-5xl px-5 py-9 sm:py-12">
        <p className="store-route-kicker">{t.auth.accountLabel}</p>
        <h1 className="store-route-title">{t.order.history}</h1>
        <p className="store-route-intro">{t.account.ordersIntro}</p>
        <div className="mt-5 flex flex-wrap gap-2.5"><Link href="/account/wishlist" className="account-action">{t.account.wishlist}</Link><Link href="/account/settings" className="account-action">{t.account.dataAndPrivacy}</Link></div>
        <div className="mt-7 grid gap-3">
          {orders.length ? orders.map((order) => (
            <Link key={order.id} href={`/account/orders/${order.id}`} className="account-order-card block rounded-2xl border border-[var(--color-border)]/25 bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0"><p className="font-semibold text-ink">{t.order.history.slice(0, -1)} {order.id}</p><p className="mt-1 text-xs leading-5 text-muted">{order.createdAt.toLocaleDateString()} · {order.items.map((item) => item.productName).join(", ")}</p></div>
                <div className="text-left sm:text-right"><p className="font-bold text-ink">{formatMoney(Number(order.total), order.currency)}</p><p className="mt-1 text-xs text-muted">{({ NOT_CONFIRMED: t.order.notConfirmed, CONFIRMED: t.order.confirmed, DELIVERED: t.order.delivered, REFUSE_DELIVERY: t.order.refuseDelivery, CANCELLED: t.order.cancelled } as const)[order.status]} · {order.paid ? t.order.paid : t.order.unpaid}</p></div>
              </div>
            </Link>
          )) : <div className="home-empty"><div><h2>{t.account.noOrders}</h2><p>{t.shop.reviewBag}</p></div><Link href="/services" className="home-text-link">{t.shop.browse}<span aria-hidden="true">→</span></Link></div>}
        </div>
      </div>
      <Footer storeName={settings.storeName} dictionary={t} accountHref="/account" />
    </main>
  );
}
