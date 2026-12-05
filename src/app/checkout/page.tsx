import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { StoreHeader } from "@/components/storefront";
import { CheckoutForm } from "@/components/storefront-client";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function CheckoutPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=%2Fcheckout");
  if (user.role !== Role.CLIENT) redirect("/dashboard");
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]); const t = getDictionary(locale);
  return <main className="min-h-screen bg-[var(--background)]"><StoreHeader storeName={settings.storeName}/><div className="mx-auto max-w-7xl px-5 py-10"><Link href="/cart" className="text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-primary)]">← {t.shop.backToBag}</Link><p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-[var(--color-primary)]">{t.shop.almostThere}</p><h1 className="mt-2 text-4xl font-bold tracking-tight text-[var(--color-ink)]">{t.shop.cashCheckout}</h1><p className="mt-3 mb-8 max-w-2xl text-sm leading-6 text-[var(--color-muted)]">{t.shop.checkoutIntro}</p><CheckoutForm clientName={user.name} clientEmail={user.email} dictionary={t}/></div><footer className="mt-16 bg-[var(--color-dark)] py-6 text-center text-xs text-white/60">{t.shop.cashOnly} · {t.shop.orderConfirmation}</footer></main>;
}
