import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { Footer, StoreHeader, formatMoney } from "@/components/storefront";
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
  return (
    <main className="store-page min-h-screen bg-background">
      <StoreHeader storeName={settings.storeName} />
      <div className="store-route-content mx-auto max-w-2xl px-5 py-14 sm:py-20">
        <section className="checkout-success-card rounded-3xl border border-[var(--color-border)]/25 bg-surface p-7 text-center sm:p-10">
          <span className="checkout-success-icon mx-auto grid size-14 place-items-center rounded-full text-2xl" aria-hidden="true">✓</span>
          <p className="store-route-kicker mt-6">{t.storefront.orderConfirmation}</p>
          <h1 className="store-route-title mt-2">{t.storefront.thanksOrder}</h1>
          <p className="store-route-intro mt-3">{t.storefront.orderAwaitingConfirmation}</p>
          <div className="checkout-success-summary mt-7 rounded-2xl p-5 text-left">
            <div className="flex justify-between gap-4 text-sm"><span className="text-muted">{t.accountPage.orderReference}</span><code className="font-semibold">{order.id}</code></div>
            <div className="mt-3 flex justify-between gap-4 text-sm"><span className="text-muted">{t.common.status}</span><span className="font-semibold">{order.status.replaceAll("_", " ")}</span></div>
            <ul className="mt-4 space-y-2 border-t border-border/20 pt-4 text-sm">{order.items.map((item, index) => <li key={`${item.productName}-${index}`} className="flex justify-between gap-3"><span>{item.productName} × {item.quantity}</span></li>)}</ul>
            <div className="mt-4 flex justify-between border-t border-border/20 pt-4 font-bold"><span>{t.common.total}</span><span>{formatMoney(Number(order.total), order.currency)}</span></div>
          </div>
          <Link href="/services" className="home-primary-cta mt-7">{t.storefront.exploreServices}<svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></Link>
        </section>
      </div>
      <Footer storeName={settings.storeName} dictionary={t} accountHref="/account" />
    </main>
  );
}
