import Link from "next/link";
import { getStoreSettings } from "@/lib/settings";
import { StoreHeader } from "@/components/storefront";
import { CartView } from "@/components/storefront-client";

export default async function CartPage() {
  const settings = await getStoreSettings();
  return <main className="min-h-screen bg-[var(--background)]"><StoreHeader storeName={settings.storeName}/><div className="mx-auto max-w-7xl px-5 py-10"><Link href="/services" className="text-xs font-semibold text-[var(--color-muted)] hover:text-[var(--color-primary)]">← Continue browsing</Link><p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-[var(--color-primary)]">Your selection</p><h1 className="mt-2 text-4xl font-bold tracking-tight text-[var(--color-ink)]">Your bag</h1><p className="mt-3 mb-8 text-sm text-[var(--color-muted)]">Review your services and quantities before checkout.</p><CartView currency={settings.currency}/></div><footer className="mt-16 bg-[var(--color-dark)] py-6 text-center text-xs text-white/60">Secure checkout · Cash payment</footer></main>;
}
