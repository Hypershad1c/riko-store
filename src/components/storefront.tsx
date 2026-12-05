import Link from "next/link";
import Image from "next/image";
import { currentUser, hasRole } from "@/lib/auth";
import { Role } from "@prisma/client";
import { AddToCartButton, CartCount } from "@/components/storefront-client";
import { formatMoney } from "@/lib/money";
import { getDictionary, getLocale } from "@/i18n/config";
import { LanguageSwitcher } from "@/components/language-switcher";
import type { Dictionary } from "@/i18n/config";
export { formatMoney } from "@/lib/money";

export async function StoreHeader({ storeName }: { storeName: string }) {
  const [user, locale] = await Promise.all([currentUser(), getLocale()]);
  const t = getDictionary(locale);
  const accountHref = user ? hasRole(user, Role.SELLER) ? "/dashboard" : "/account" : "/login";
  return <header className="sticky top-0 z-30 border-b border-white/10 bg-[var(--color-dark)] text-white"><div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4"><Link className="shrink-0 text-lg font-bold tracking-tight" href="/">{storeName}</Link><nav className="hidden items-center gap-7 text-sm text-white/75 md:flex"><Link href="/services" className="transition hover:text-white">{t.common.services}</Link><Link href="/#how-it-works" className="transition hover:text-white">{t.storefront.howItWorks}</Link><Link href="/#faq" className="transition hover:text-white">{t.storefront.faq}</Link></nav><div className="flex items-center gap-2 text-sm"><LanguageSwitcher locale={locale}/><Link href={accountHref} className="rounded-lg px-3 py-2 text-white/80 transition hover:text-white">{user ? hasRole(user, Role.SELLER) ? "Dashboard" : t.common.account : t.common.signIn}</Link><Link href="/cart" className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 font-semibold transition hover:bg-white/15"><span aria-hidden>{t.storefront.bag}</span><CartCount/></Link></div></div></header>;
}

export function ProductCard({ product, currency, dictionary }: { product: { id: string; slug: string; name: string; description: string; price: string | number | { toString(): string }; deliveryDays: number; mostOrdered: boolean; images: Array<{ secureUrl: string }> }; currency: string; dictionary: Dictionary }) {
  const price = Number(product.price);
  return <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10"><Link href={`/services/${product.slug}`} className="block"><div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-blue-100 via-slate-50 to-indigo-100 dark:from-blue-950 dark:via-slate-900 dark:to-indigo-950">{product.images[0] ? <Image src={product.images[0].secureUrl} alt={product.name} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw" unoptimized className="object-cover transition duration-500 group-hover:scale-105"/> : <span className="grid h-full place-items-center text-4xl text-blue-500/50" aria-hidden>✦</span>}{product.mostOrdered && <span className="absolute left-3 top-3 rounded-full bg-[var(--color-dark)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">{dictionary.storefront.mostOrdered}</span>}</div></Link><div className="flex flex-1 flex-col p-5"><Link href={`/services/${product.slug}`}><h3 className="text-lg font-bold text-[var(--color-ink)] transition group-hover:text-[var(--color-primary)]">{product.name}</h3></Link><p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-[var(--color-muted)]">{product.description}</p><div className="mt-5 flex items-end justify-between gap-3 border-t border-[var(--color-border)]/20 pt-4"><div><p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-muted)]">{dictionary.storefront.startingAt}</p><p className="mt-1 text-xl font-bold text-[var(--color-ink)]">{formatMoney(price, currency)}</p></div><p className="text-right text-xs leading-5 text-[var(--color-muted)]">{dictionary.storefront.delivery}<br/><b className="text-[var(--color-ink)]">{product.deliveryDays} {product.deliveryDays === 1 ? dictionary.shop.day : dictionary.shop.days}</b></p></div><AddToCartButton dictionary={dictionary} product={{ productId: product.id, slug: product.slug, name: product.name, price, deliveryDays: product.deliveryDays, imageUrl: product.images[0]?.secureUrl ?? null }}/></div></article>;
}

