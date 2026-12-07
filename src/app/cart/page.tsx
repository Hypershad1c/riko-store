import Link from "next/link";
import { getStoreSettings } from "@/lib/settings";
import { Footer, StoreHeader } from "@/components/storefront";
import { CartView } from "@/components/storefront-client";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function CartPage() {
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]); const t = getDictionary(locale);
  return <main className="store-page min-h-screen bg-background"><StoreHeader storeName={settings.storeName}/><div className="store-route-content mx-auto max-w-7xl px-5 py-9 sm:py-12"><Link href="/services" className="store-route-back">← {t.shop.continueBrowsing}</Link><p className="store-route-kicker">{t.shop.selection}</p><h1 className="store-route-title">{t.shop.bag}</h1><p className="store-route-intro mb-8">{t.shop.reviewBag}</p><CartView currency={settings.currency} dictionary={t}/></div><Footer storeName={settings.storeName} dictionary={t} accountHref="/login" /></main>;
}
