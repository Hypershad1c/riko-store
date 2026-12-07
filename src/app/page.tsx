import Link from "next/link";
import { Role } from "@prisma/client";
import { currentUser, hasRole } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { visibleCategories, visibleProducts } from "@/lib/catalog";
import { databaseIsConfigured } from "@/lib/database";
import { ProductCard, StoreHeader, CategoryCard, TimelineItem, ReviewCard, FAQItem, TrustBadge, EmptyState, SectionHeader, Footer } from "@/components/storefront";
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
  const localizedFaqs = [
    [t.storefront.faqOrder, t.storefront.faqOrderAnswer],
    [t.storefront.faqPay, t.storefront.faqPayAnswer],
    [t.storefront.faqTime, t.storefront.faqTimeAnswer],
    [t.storefront.faqHelp, t.storefront.faqHelpAnswer],
  ];
  const accountHref = user ? (hasRole(user, Role.SELLER) ? "/dashboard" : "/account") : "/login";

  return (
    <main className="min-h-screen bg-background">
      <StoreHeader storeName={settings.storeName} />

      {/* Hero Section - Asymmetric, display type, single CTA, no search bar */}
      <section id="home" className="hero-surface relative isolate overflow-hidden bg-dark text-white animate-hero-enter">
        {/* Background glow */}
        <div className="absolute -right-32 -top-40 -z-10 size-[34rem] rounded-full bg-primary/10 blur-3xl animate-glow-pulse" aria-hidden="true" />
        <div className="absolute -left-32 -bottom-40 -z-10 size-[34rem] rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />

        <div className="mx-auto hero-grid max-w-7xl px-5 py-20 sm:py-28 lg:py-32">
          {/* Left Content - Display type */}
          <div className="max-w-2xl">
            <p className="kicker animate-fade-in stagger-0">{t.storefront.heroKicker}</p>
            <h1 className="mt-4 heading-display gradient-text-primary animate-fade-in-up stagger-1 text-balance">
              {t.storefront.heroTitle}
            </h1>
            <p className="mt-6 body-lg max-w-xl animate-fade-in stagger-2">
              {t.storefront.heroDescription}
            </p>

            {/* Single CTA - No search bar */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row animate-fade-in-right stagger-3">
              <Link
                href="/services"
                className="btn-primary text-center"
              >
                {t.storefront.exploreServices}
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/#how-it-works"
                className="btn-outline border-white/30 text-white hover:bg-white/10 hover:border-white text-center"
              >
                {t.storefront.howItWorks}
              </Link>
            </div>

            {/* Trust Badges - Clean row */}
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-300 animate-fade-in stagger-4">
              <TrustBadge
                icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></svg>}
                label={t.storefront.trustPricing}
              />
              <TrustBadge
                icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>}
                label={t.storefront.trustCash}
              />
              <TrustBadge
                icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" /></svg>}
                label={t.storefront.trustUpdates}
              />
            </div>
          </div>

          {/* Right Visual - Asymmetric, distinctive */}
          <div className="relative mx-auto w-full max-w-lg animate-float">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-primary/10 blur-2xl" aria-hidden="true" />
            <div className="relative rounded-[2rem] border border-white/10 bg-white/[.06] p-5 shadow-2xl backdrop-blur sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-200">{t.storefront.wayTitle}</p>
                  <p className="mt-1 text-xl font-bold text-white">{t.storefront.waySubtitle}</p>
                </div>
                <span className="inline-flex items-center justify-center size-12 rounded-2xl bg-primary/25 text-2xl text-sky-200 animate-bounce-subtle">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
              </div>

              <div className="mt-7 space-y-3">
                {[
                  ["01", t.storefront.choose, t.storefront.chooseDescription],
                  ["02", t.storefront.briefStep, t.storefront.briefStepDescription],
                  ["03", t.storefront.deliveryStep, t.storefront.deliveryStepDescription],
                ].map(([n, title, description]) => (
                  <div key={n} className="flex gap-4 rounded-2xl border border-white/5 bg-white/[.04] p-4 group transition-all hover:border-primary/30 hover:bg-white/10">
                    <span className="inline-flex items-center justify-center shrink-0 size-10 rounded-xl bg-primary/25 text-xs font-bold text-sky-100">
                      {n}
                    </span>
                    <div>
                      <h2 className="font-semibold text-white group-hover:text-sky-100 transition-colors">{title}</h2>
                      <p className="mt-1 text-sm leading-6 text-slate-300">{description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl bg-gold/10 border border-gold/20 px-4 py-3 text-sm">
                <span className="text-gold/90">{t.storefront.paymentMethod}</span>
                <span className="font-semibold text-gold">{t.storefront.cashOnly}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Services - Asymmetric Grid: 8-col featured + 2x4-col */}
      <section className="section-default animate-featured-enter">
        <div className="container-custom">
          <SectionHeader
            kicker={t.storefront.popular}
            title={t.storefront.returning}
            action={
              <Link href="/services" className="btn-link">
                {t.storefront.browse}
                <span aria-hidden="true">→</span>
              </Link>
            }
          />
          {featured.length ? (
            <div className="mt-8 featured-grid">
              {/* Main featured - 8 cols on lg */}
              <div className="featured-main">
                <ProductCard
                  product={featured[0]}
                  currency={settings.currency}
                  dictionary={t}
                  featured={true}
                />
              </div>
              {/* Side cards - 2x4 cols */}
              <div className="featured-side">
                {featured.slice(1, 3).map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={settings.currency}
                    dictionary={t}
                  />
                ))}
              </div>
              {/* Remaining in grid */}
              <div className="lg:col-span-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {featured.slice(3).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={settings.currency}
                    dictionary={t}
                  />
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-8">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 17" />
                </svg>
              }
              title={t.storefront.servicesPreparing}
              description={t.storefront.checkBackSoon}
              action={
                <Link href="/services" className="btn-primary">
                  {t.storefront.exploreServices}
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Categories - Horizontal scroll pills */}
      {categories.length > 0 && (
        <section className="border-y border-border/20 bg-surface animate-category-enter">
          <div className="container-custom py-14">
            <SectionHeader
              kicker={t.storefront.findStartingPoint}
              title={t.storefront.exploreByCategory}
            />
            <div className="mt-7 category-pills" role="list" aria-label={t.storefront.categories}>
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  dictionary={t}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works - Timeline layout */}
      <section id="how-it-works" className="section-default">
        <div className="container-custom">
          <SectionHeader
            kicker={t.storefront.straightforward}
            title={t.storefront.howItWorks}
            description={t.storefront.howDescription}
          />
          <div className="mt-10 timeline">
            {[
              {
                step: 1,
                title: t.storefront.browseStep,
                description: t.storefront.browseStepDescription,
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                ),
              },
              {
                step: 2,
                title: t.storefront.briefStep,
                description: t.storefront.briefStepDescription,
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
                    <path d="M14.5 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                ),
              },
              {
                step: 3,
                title: t.storefront.deliveryStep,
                description: t.storefront.deliveryStepDescription,
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6">
                    <path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                ),
              },
            ].map((item, idx) => (
              <TimelineItem
                key={item.step}
                step={item.step}
                title={item.title}
                description={item.description}
                icon={item.icon}
                isLast={idx === 2}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-primary/5 dark:bg-primary/10">
        <div className="container-custom py-16">
          <SectionHeader
            kicker={t.storefront.fromCommunity}
            title={t.storefront.goodWorkSpeaks}
            action={
              <Link href={accountHref} className="btn-link">
                {user ? t.storefront.yourAccount : t.storefront.joinCommunity}
                <span aria-hidden="true">→</span>
              </Link>
            }
          />
          {reviews.length ? (
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} dictionary={t} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-8">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 00-3-3.87" />
                  <path d="M16 3.13a4 4 0 010 7.75" />
                </svg>
              }
              title={t.storefront.goodWorkSpeaks}
              description={t.storefront.reviewsEmpty}
            />
          )}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section-compact">
        <div className="container-custom">
          <SectionHeader
            kicker={t.storefront.questionsAnswered}
            title={t.storefront.fewHelpfulDetails}
          />
          <div className="mt-8 divide-y divide-border/20 max-w-3xl">
            {localizedFaqs.map(([question, answer]) => (
              <FAQItem key={question} question={question} answer={answer} />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer storeName={settings.storeName} dictionary={t} accountHref={accountHref} />
    </main>
  );
}
