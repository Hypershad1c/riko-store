import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { StoreHeader, formatMoney } from "@/components/storefront";
import { AddToCartButton } from "@/components/storefront-client";
import { WishlistButton } from "@/components/account-extras";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function WishlistPage() {
  const user = await currentUser(); if (!user) redirect("/login"); if (user.role !== Role.CLIENT) redirect("/dashboard");
  const [settings, items, locale] = await Promise.all([getStoreSettings(), prisma.wishlistItem.findMany({ where: { userId: user.id, product: { visible: true, deletedAt: null, category: { deletedAt: null } } }, orderBy: { createdAt: "desc" }, include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 }, category: { select: { name: true } } } } } }), getLocale()]); const t = getDictionary(locale);
  return <main className="min-h-screen bg-[var(--background)]"><StoreHeader storeName={settings.storeName}/><div className="mx-auto max-w-6xl px-5 py-10"><Link href="/account" className="text-sm text-[var(--color-primary)]">← Account</Link><h1 className="mt-4 text-4xl font-bold text-[var(--color-ink)]">{t.account.wishlist}</h1><p className="mt-2 text-sm text-[var(--color-muted)]">{t.account.savedForLater}</p>{items.length ? <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(({ product }) => <article key={product.id} className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5"><Link href={`/services/${product.slug}`} className="text-lg font-bold text-[var(--color-ink)]">{product.name}</Link><p className="mt-2 text-sm text-[var(--color-muted)]">{product.category.name} · {formatMoney(Number(product.price), settings.currency)}</p><p className="mt-2 text-xs text-[var(--color-muted)]">{product.deliveryDays} {product.deliveryDays === 1 ? t.shop.day : t.shop.days} {t.storefront.delivery}</p><AddToCartButton dictionary={t} product={{ productId: product.id, slug: product.slug, name: product.name, price: Number(product.price), deliveryDays: product.deliveryDays, imageUrl: product.images[0]?.secureUrl ?? null }}/><WishlistButton dictionary={t} productId={product.id} signedIn initiallySaved/></article>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-[var(--color-border)]/40 bg-[var(--surface)] p-10 text-center"><h2 className="font-semibold">{t.account.wishlistEmpty}</h2><Link href="/services" className="mt-3 inline-block text-sm text-[var(--color-primary)]">{t.shop.browse}</Link></div>}</div></main>;
}
