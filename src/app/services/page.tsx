import Link from "next/link";
import { Prisma } from "@prisma/client";
import { getStoreSettings } from "@/lib/settings";
import { visibleCategories, visibleProducts } from "@/lib/catalog";
import { Footer, ProductCard, StoreHeader } from "@/components/storefront";
import { getDictionary, getLocale } from "@/i18n/config";

type Search = Promise<{ q?: string; category?: string; min?: string; max?: string; sort?: string }>;
const numberParam = (value?: string) => {
  if (!value || !/^\d+(\.\d{1,2})?$/.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};

export default async function ServicesPage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const [settings, categories, locale] = await Promise.all([getStoreSettings(), visibleCategories(), getLocale()]);
  const t = getDictionary(locale);
  const query = params.q?.trim().slice(0, 100) || "";
  const min = numberParam(params.min);
  const max = numberParam(params.max);
  const category = categories.find((item) => item.slug === params.category);
  const where: Prisma.ProductWhereInput = {};
  if (query) where.OR = [{ name: { contains: query, mode: "insensitive" } }, { description: { contains: query, mode: "insensitive" } }];
  if (category) where.category = { slug: category.slug, deletedAt: null };
  else if (params.category) where.id = "__no_such_category__";
  if (min !== undefined || max !== undefined) where.price = { ...(min !== undefined ? { gte: new Prisma.Decimal(min) } : {}), ...(max !== undefined ? { lte: new Prisma.Decimal(max) } : {}) };
  const sort = params.sort === "price-low" ? "price-asc" : params.sort === "price-high" ? "price-desc" : "featured";
  const products = await visibleProducts(where, 72, sort);

  return (
    <main className="store-page min-h-screen bg-background">
      <StoreHeader storeName={settings.storeName} />
      <section className="store-route-hero">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:py-14">
          <Link href="/" className="store-route-back">{t.common.home}</Link>
          <p className="store-route-kicker">{t.common.services}</p>
          <h1 className="store-route-title">{t.storefront.servicesTitle}</h1>
          <p className="store-route-intro">{t.storefront.servicesDescription}</p>
        </div>
      </section>
      <div className="store-route-content mx-auto max-w-7xl px-5 py-8 sm:py-10">
        <form method="get" className="catalog-filters grid gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1.3fr_1fr_1fr_1.3fr_auto]">
          <label>{t.shop.search}<input name="q" defaultValue={query} placeholder={t.shop.search} /></label>
          <label>{t.shop.category}<select name="category" defaultValue={params.category ?? ""}><option value="">{t.shop.allCategories}</option>{categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
          <label>{t.shop.minPrice}<input name="min" type="number" min="0" step="0.01" defaultValue={params.min ?? ""} /></label>
          <label>{t.shop.maxPrice}<input name="max" type="number" min="0" step="0.01" defaultValue={params.max ?? ""} /></label>
          <label>{t.shop.sortBy}<select name="sort" defaultValue={params.sort ?? "featured"}><option value="featured">{t.shop.featured}</option><option value="price-low">{t.shop.priceLow}</option><option value="price-high">{t.shop.priceHigh}</option></select></label>
          <div className="catalog-filter-actions"><button type="submit">{t.shop.applyFilters}</button><Link href="/services">{t.shop.clearFilters}</Link></div>
        </form>
        <div className="catalog-results-heading"><p><b>{products.length}</b> {products.length === 1 ? t.shop.service : t.shop.services} {t.shop.found}{products.length === 72 ? " · Showing first 72" : ""}</p><span>{t.shop.cashAvailable}</span></div>
        {products.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map((product, index) => <div key={product.id} className="home-product-reveal" style={{ "--reveal-index": index } as React.CSSProperties}><ProductCard product={product} currency={settings.currency} dictionary={t} /></div>)}</div> : <div className="home-empty"><div><h2>{t.shop.noMatches}</h2><p>{t.shop.tryFilters}</p></div><Link href="/services" className="home-text-link">{t.shop.clearFilters}<span aria-hidden="true">→</span></Link></div>}
      </div>
      <Footer storeName={settings.storeName} dictionary={t} accountHref="/login" />
    </main>
  );
}
