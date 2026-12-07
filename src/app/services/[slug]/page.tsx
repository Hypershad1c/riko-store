import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { visibleProducts } from "@/lib/catalog";
import { Footer, ProductCard, StoreHeader, formatMoney } from "@/components/storefront";
import { AddToCartButton } from "@/components/storefront-client";
import { currentUser } from "@/lib/auth";
import { Role } from "@prisma/client";
import { WishlistButton } from "@/components/account-extras";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  const t = getDictionary(locale);
  const product = await prisma.product.findFirst({ where: { slug, visible: true, deletedAt: null, category: { deletedAt: null } }, include: { category: { select: { id: true, name: true, slug: true } }, images: { orderBy: { position: "asc" } } } }).catch(() => null);
  if (!product) notFound();
  const related = await visibleProducts({ categoryId: product.categoryId, id: { not: product.id } }, 3);
  const user = await currentUser();
  const initiallySaved = user?.role === Role.CLIENT
    ? Boolean(await prisma.wishlistItem.findUnique({ where: { userId_productId: { userId: user.id, productId: product.id } }, select: { id: true } }))
    : false;
  const price = Number(product.price);

  return (
    <main className="store-page min-h-screen bg-background">
      <StoreHeader storeName={settings.storeName} />
      <div className="store-route-content mx-auto max-w-7xl px-5 py-7 sm:py-10">
        <nav className="store-breadcrumbs" aria-label="Breadcrumb"><Link href="/">{t.common.home}</Link><span>/</span><Link href="/services">{t.common.services}</Link><span>/</span><Link href={`/services?category=${encodeURIComponent(product.category.slug)}`}>{product.category.name}</Link></nav>
        <div className="service-detail-grid mt-7 grid gap-8 lg:grid-cols-[1.05fr_.95fr] lg:items-start lg:gap-12">
          <div className="service-detail-image">
            {product.images[0] ? <Image src={product.images[0].secureUrl} alt={product.name} width={1200} height={900} unoptimized priority className="aspect-[4/3] w-full object-cover" /> : <div className="service-detail-placeholder grid aspect-[4/3] place-items-center" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg></div>}
          </div>
          <section className="service-detail-panel lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center gap-2">{product.mostOrdered && <span className="service-detail-badge">{t.storefront.mostOrdered}</span>}<span className="service-detail-category">{product.category.name}</span></div>
            <h1 className="service-detail-title">{product.name}</h1>
            <p className="service-detail-description">{product.description}</p>
            <div className="service-detail-specs grid grid-cols-2 gap-3"><div><p>{t.servicePage.price}</p><strong>{formatMoney(price, settings.currency)}</strong></div><div><p>{t.servicePage.deliveryEstimate}</p><strong>{product.deliveryDays} {product.deliveryDays === 1 ? t.shop.day : t.shop.days}</strong></div></div>
            <div className="mt-4"><AddToCartButton dictionary={t} product={{ productId: product.id, slug: product.slug, name: product.name, price, deliveryDays: product.deliveryDays, imageUrl: product.images[0]?.secureUrl ?? null }} />{user?.role === Role.CLIENT && <WishlistButton dictionary={t} productId={product.id} signedIn initiallySaved={initiallySaved} />}</div>
            <p className="service-detail-note">{t.servicePage.cashNote}</p>
            <div className="service-next-card"><h2>{t.servicePage.nextTitle}</h2><ol><li>{t.servicePage.nextOne}</li><li>{t.servicePage.nextTwo}</li><li>{t.servicePage.nextThree}</li></ol></div>
          </section>
        </div>
        <ProductReviews productId={product.id} dictionary={t} />
        {related.length > 0 && <section className="mt-14"><div className="home-section-heading"><div><p className="home-section-kicker">{t.servicePage.moreIn} {product.category.name}</p></div><Link href={`/services?category=${product.category.slug}`} className="home-text-link">{t.servicePage.seeAll}<span aria-hidden="true">→</span></Link></div><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((item, index) => <div key={item.id} className="home-product-reveal" style={{ "--reveal-index": index } as React.CSSProperties}><ProductCard product={item} currency={settings.currency} dictionary={t} /></div>)}</div></section>}
      </div>
      <Footer storeName={settings.storeName} dictionary={t} accountHref="/login" />
    </main>
  );
}

async function ProductReviews({ productId, dictionary }: { productId: string; dictionary: import("@/i18n/config").Dictionary }) {
  const reviews = await prisma.review.findMany({ where: { productId }, orderBy: { createdAt: "desc" }, take: 12, include: { user: { select: { name: true } } } }).catch(() => []);
  if (!reviews.length) return null;
  const average = reviews.reduce((total, review) => total + review.rating, 0) / reviews.length;
  return <section className="service-reviews mt-14"><div className="home-section-heading"><div><p className="home-section-kicker">{dictionary.servicePage.reviews}</p><h2 className="home-section-title">{average.toFixed(1)} {dictionary.servicePage.outOf} 5 <span className="service-review-stars">{"★".repeat(Math.round(average))}</span></h2></div><p className="service-review-count">{reviews.length} {dictionary.servicePage.verifiedReviews}</p></div><div className="mt-5 grid gap-3 md:grid-cols-2">{reviews.map((review) => <article key={review.id} className="home-review-card"><div className="flex items-center justify-between"><span className="service-review-stars">{"★".repeat(review.rating)}<span>{"★".repeat(5 - review.rating)}</span></span><span className="text-xs text-muted">{review.createdAt.toLocaleDateString()}</span></div>{review.body && <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{review.body}</p>}<p className="mt-3 text-xs font-semibold text-muted">{review.user.name || dictionary.servicePage.verifiedCustomer}</p></article>)}</div></section>;
}
