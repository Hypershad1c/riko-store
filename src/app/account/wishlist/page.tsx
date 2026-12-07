import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { Footer, StoreHeader, formatMoney } from "@/components/storefront";
import { AddToCartButton } from "@/components/storefront-client";
import { WishlistButton } from "@/components/account-extras";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function WishlistPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== Role.CLIENT) redirect("/dashboard");
  const [settings, items, locale] = await Promise.all([
    getStoreSettings(),
    prisma.wishlistItem.findMany({ where: { userId: user.id, product: { visible: true, deletedAt: null, category: { deletedAt: null } } }, orderBy: { createdAt: "desc" }, include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 }, category: { select: { name: true } } } } } }),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  return (
    <main className="store-page min-h-screen bg-background">
      <StoreHeader storeName={settings.storeName} />
      <div className="store-route-content mx-auto max-w-6xl px-5 py-9 sm:py-12">
        <Link href="/account" className="store-route-back">← {t.auth.accountLabel}</Link>
        <p className="store-route-kicker">{t.auth.accountLabel}</p>
        <h1 className="store-route-title">{t.account.wishlist}</h1>
        <p className="store-route-intro">{t.account.savedForLater}</p>
        {items.length ? <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(({ product }) => (
          <article key={product.id} className="service-card group overflow-hidden">
            <Link href={`/services/${product.slug}`} className="service-card-visual relative block aspect-[4/3]" aria-label={product.name}>
              {product.images[0] ? <Image src={product.images[0].secureUrl} alt={product.name} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw" unoptimized className="service-card-image object-cover" /> : <div className="service-card-placeholder grid h-full place-items-center" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg></div>}
            </Link>
            <div className="service-card-content flex flex-col p-5"><Link href={`/services/${product.slug}`}><h2 className="service-card-title">{product.name}</h2></Link><p className="mt-2 text-sm text-muted">{product.category.name}</p><div className="service-card-meta mt-4 flex items-end justify-between gap-3"><div><p className="service-card-price-label">{t.storefront.startingAt}</p><p className="service-card-price">{formatMoney(Number(product.price), settings.currency)}</p></div><p className="text-right text-xs text-muted">{product.deliveryDays} {product.deliveryDays === 1 ? t.shop.day : t.shop.days}</p></div><AddToCartButton dictionary={t} product={{ productId: product.id, slug: product.slug, name: product.name, price: Number(product.price), deliveryDays: product.deliveryDays, imageUrl: product.images[0]?.secureUrl ?? null }} /><WishlistButton dictionary={t} productId={product.id} signedIn initiallySaved /></div>
          </article>
        ))}</div> : <div className="home-empty mt-7"><div><h2>{t.account.wishlistEmpty}</h2><p>{t.account.savedForLater}</p></div><Link href="/services" className="home-text-link">{t.shop.browse}<span aria-hidden="true">→</span></Link></div>}
      </div>
      <Footer storeName={settings.storeName} dictionary={t} accountHref="/account" />
    </main>
  );
}
