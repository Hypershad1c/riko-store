import Image from "next/image";
import Link from "next/link";
import { Role } from "@prisma/client";
import { currentUser, hasRole } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { visibleCategories, visibleProducts } from "@/lib/catalog";
import { databaseIsConfigured } from "@/lib/database";
import { ProductCard, StoreHeader, Footer } from "@/components/storefront";
import { formatMoney } from "@/lib/money";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function Home() {
  const [user, settings, featured, categories, reviews, locale] = await Promise.all([
    currentUser(),
    getStoreSettings(),
    visibleProducts({}, 6),
    visibleCategories(),
    databaseIsConfigured()
      ? prisma.review.findMany({
          where: { rating: { gte: 1, lte: 5 } },
          include: { user: { select: { name: true } }, product: { select: { name: true } } },
          orderBy: { createdAt: "desc" },
          take: 3,
        }).catch(() => [])
      : Promise.resolve([]),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  const accountHref = user ? (hasRole(user, Role.SELLER) ? "/dashboard" : "/account") : "/login";
  const localizedFaqs = [
    [t.storefront.faqOrder, t.storefront.faqOrderAnswer],
    [t.storefront.faqPay, t.storefront.faqPayAnswer],
    [t.storefront.faqTime, t.storefront.faqTimeAnswer],
    [t.storefront.faqHelp, t.storefront.faqHelpAnswer],
  ];
  const heroProduct = featured[0];

  return (
    <main className="shop-home min-h-screen bg-background">
      <StoreHeader storeName={settings.storeName} />

      <section className="home-hero">
        <div className="home-hero-grid mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-24">
          <div className="home-hero-copy">
            <p className="home-eyebrow"><span className="home-eyebrow-dot" />{t.storefront.heroKicker}</p>
            <h1 className="home-title">{t.storefront.heroTitle}</h1>
            <p className="home-intro">{t.storefront.heroDescription}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/services" className="home-primary-cta">
                {t.storefront.exploreServices}
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
              </Link>
              <Link href="/#how-it-works" className="home-secondary-cta">{t.storefront.howItWorks}</Link>
            </div>
            <div className="home-assurances mt-8 flex flex-wrap gap-x-5 gap-y-3">
              {[
                [t.storefront.trustPricing, <path key="a" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />],
                [t.storefront.trustCash, <><path key="a" d="M12 1v22" /><path key="b" d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></>],
                [t.storefront.trustUpdates, <><rect key="a" x="2" y="3" width="20" height="14" rx="2" /><path key="b" d="M8 21h8M12 17v4" /></>],
              ].map(([label, icon]) => (
                <span key={String(label)} className="home-assurance">
                  <svg className="size-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{icon}</svg>
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="home-visual">
            <div className="home-visual-wash" aria-hidden="true" />
            <div className="home-visual-frame">
              <div className="home-visual-topline">
                <span className="home-visual-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 19V5m0 14h16M8 15l3-4 3 2 5-7" /></svg></span>
                <span className="home-visual-label">{t.storefront.wayTitle}</span>
                <span className="home-live-pill"><i />{t.storefront.cashOnly}</span>
              </div>
              {heroProduct ? (
                <Link href={`/services/${heroProduct.slug}`} className="home-feature-product">
                  <div className="home-feature-image">
                    {heroProduct.images[0] ? <Image src={heroProduct.images[0].secureUrl} alt={heroProduct.name} fill sizes="(max-width: 1024px) 90vw, 42vw" unoptimized priority className="object-cover" /> : <div className="home-feature-placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg></div>}
                    {heroProduct.mostOrdered && <span className="home-feature-tag">{t.storefront.mostOrdered}</span>}
                  </div>
                  <div className="home-feature-meta">
                    <div className="min-w-0"><p className="home-feature-overline">{t.storefront.waySubtitle}</p><h2 className="home-feature-title">{heroProduct.name}</h2></div>
                    <span className="home-feature-arrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></span>
                  </div>
                  <div className="home-feature-footer"><span>{t.storefront.startingAt}</span><strong>{formatMoney(Number(heroProduct.price), settings.currency)}</strong><span className="home-feature-delivery">{heroProduct.deliveryDays} {heroProduct.deliveryDays === 1 ? t.shop.day : t.shop.days}</span></div>
                </Link>
              ) : (
                <div className="home-process-preview">
                  {[["01", t.storefront.choose], ["02", t.storefront.briefStep], ["03", t.storefront.deliveryStep]].map(([number, label], index) => <div key={number} className="home-process-row"><span className="home-process-number">{number}</span><div className="home-process-copy"><strong>{label}</strong><span>{index === 0 ? t.storefront.chooseDescription : index === 1 ? t.storefront.briefStepDescription : t.storefront.deliveryStepDescription}</span></div><span className="home-process-check">✓</span></div>)}
                  <div className="home-process-note"><span>{t.storefront.paymentMethod}</span><strong>{t.storefront.cashOnly}</strong></div>
                </div>
              )}
              <div className="home-visual-caption"><span>{t.storefront.footerBlurb}</span><span className="home-caption-dot" />{settings.storeName}</div>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="home-category-band">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="home-category-label">{t.storefront.findStartingPoint}</p>
            <div className="home-category-list" aria-label={t.storefront.categories}>
              {categories.slice(0, 6).map((category) => <Link key={category.id} href={`/services?category=${encodeURIComponent(category.slug)}`} className="home-category-link">{category.name}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg></Link>)}
              <Link href="/services" className="home-category-all">{t.storefront.browse}<span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>
      )}

      <section className="home-section mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:py-24">
        <div className="home-section-heading">
          <div><p className="home-section-kicker">{t.storefront.popular}</p><h2 className="home-section-title">{t.storefront.returning}</h2></div>
          <Link href="/services" className="home-text-link">{t.storefront.browse}<span aria-hidden="true">→</span></Link>
        </div>
        {featured.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product, index) => <div key={product.id} className="home-product-reveal" style={{ "--reveal-index": index } as React.CSSProperties}><ProductCard product={product} currency={settings.currency} dictionary={t} featured={index === 0} /></div>)}
          </div>
        ) : (
          <div className="home-empty"><span className="home-empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg></span><div><h3>{t.storefront.servicesPreparing}</h3><p>{t.storefront.checkBackSoon}</p></div><Link href="/services" className="home-text-link">{t.storefront.exploreServices}<span aria-hidden="true">→</span></Link></div>
        )}
      </section>

      <section id="how-it-works" className="home-process-section">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:py-24">
          <div className="home-section-heading"><div><p className="home-section-kicker">{t.storefront.straightforward}</p><h2 className="home-section-title">{t.storefront.howItWorks}</h2><p className="home-section-description">{t.storefront.howDescription}</p></div><span className="home-process-aside">{t.storefront.paymentMethod}<strong>{t.storefront.cashOnly}</strong></span></div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {[
              [t.storefront.browseStep, t.storefront.browseStepDescription, <svg key="browse-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>],
              [t.storefront.briefStep, t.storefront.briefStepDescription, <svg key="brief-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>],
              [t.storefront.deliveryStep, t.storefront.deliveryStepDescription, <svg key="delivery-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 7h11v12H3zM14 11h4l3 3v5h-7z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="17.5" cy="19" r="1.5"/></svg>],
            ].map(([title, description, icon], index) => (
              <article key={String(title)} className="home-step-card"><div className="home-step-top"><span className="home-step-icon">{icon}</span><span className="home-step-number">0{index + 1}</span></div><h3>{title}</h3><p>{description}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-reviews-section">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:py-20">
          <div className="home-section-heading"><div><p className="home-section-kicker">{t.storefront.fromCommunity}</p><h2 className="home-section-title">{t.storefront.goodWorkSpeaks}</h2></div><Link href={accountHref} className="home-text-link">{user ? t.storefront.yourAccount : t.storefront.joinCommunity}<span aria-hidden="true">→</span></Link></div>
          {reviews.length ? <div className="mt-8 grid gap-4 md:grid-cols-3">{reviews.map((review) => <article key={review.id} className="home-review-card"><div className="home-review-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}<span>{"★".repeat(5 - review.rating)}</span></div><blockquote>{review.body || `${t.storefront.greatExperience} ${review.product.name}.`}</blockquote><p>{review.user.name || t.storefront.verifiedCustomer}</p></article>)}</div> : <div className="home-empty"><span className="home-empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg></span><div><h3>{t.storefront.goodWorkSpeaks}</h3><p>{t.storefront.reviewsEmpty}</p></div><Link href={accountHref} className="home-text-link">{user ? t.storefront.yourAccount : t.storefront.joinCommunity}<span aria-hidden="true">→</span></Link></div>}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-7xl px-5 py-16 sm:py-20 lg:py-24">
        <div className="home-section-heading"><div><p className="home-section-kicker">{t.storefront.questionsAnswered}</p><h2 className="home-section-title">{t.storefront.fewHelpfulDetails}</h2></div></div>
        <div className="home-faq-list mt-8 max-w-3xl">{localizedFaqs.map(([question, answer]) => <details key={question} className="home-faq-item"><summary>{question}<span className="home-faq-toggle" aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>
      </section>

      <Footer storeName={settings.storeName} dictionary={t} accountHref={accountHref} />
    </main>
  );
}
