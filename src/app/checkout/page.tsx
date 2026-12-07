import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { Footer, StoreHeader } from "@/components/storefront";
import { CheckoutForm } from "@/components/storefront-client";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function CheckoutPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=%2Fcheckout");
  if (user.role !== Role.CLIENT) redirect("/dashboard");
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]); const t = getDictionary(locale);
  return <main className="store-page min-h-screen bg-background"><StoreHeader storeName={settings.storeName}/><div className="store-route-content mx-auto max-w-7xl px-5 py-9 sm:py-12"><Link href="/cart" className="store-route-back">← {t.shop.backToBag}</Link><p className="store-route-kicker">{t.shop.almostThere}</p><h1 className="store-route-title">{t.shop.cashCheckout}</h1><p className="store-route-intro mb-8 max-w-2xl">{t.shop.checkoutIntro}</p><CheckoutForm clientName={user.name} clientEmail={user.email} dictionary={t}/></div><Footer storeName={settings.storeName} dictionary={t} accountHref="/login" /></main>;
}
