import Link from 'next/link';
import Image from 'next/image';
import { currentUser, hasRole } from '@/lib/auth';
import { Role } from '@prisma/client';
import { AddToCartButton, CartCount } from '@/components/storefront-client';
import { formatMoney } from '@/lib/money';
import { getDictionary, getLocale } from '@/i18n/config';
import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemeToggle } from '@/components/theme-toggle';
import type { Dictionary } from '@/i18n/config';
import { cn } from '@/lib/design-system';

export { formatMoney } from '@/lib/money';

/**
 * Modern Store Header - Clean, minimal, sticky
 */
export async function StoreHeader({ storeName }: { storeName: string }) {
  const [user, locale] = await Promise.all([currentUser(), getLocale()]);
  const t = getDictionary(locale);
  const accountHref = user ? (hasRole(user, Role.SELLER) ? '/dashboard' : '/account') : '/login';

  return (
    <header className='sticky top-0 z-[var(--z-sticky)] border-b border-border/10 bg-background/80 backdrop-blur-xl text-ink animate-slide-down'>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4'>
        {/* Logo */}
        <Link href='/' className='shrink-0 flex items-center gap-2' aria-label={storeName}>
          <div className='inline-flex items-center justify-center size-9 rounded-xl bg-primary text-primary-foreground font-bold animate-float'>
            <svg className='size-5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
              <path d='M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 002 2z' />
            </svg>
          </div>
          <span className='text-lg font-bold tracking-tight hidden sm:block'>{storeName}</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className='hidden md:flex items-center gap-1' aria-label='Main navigation'>
          <Link
            href='/services'
            className='rounded-lg px-3 py-2 text-sm font-medium text-muted transition-all hover:text-ink hover:bg-primary/5'
          >
            {t.common.services}
          </Link>
          <Link
            href='/#how-it-works'
            className='rounded-lg px-3 py-2 text-sm font-medium text-muted transition-all hover:text-ink hover:bg-primary/5'
          >
            {t.storefront.howItWorks}
          </Link>
          <Link
            href='/#faq'
            className='rounded-lg px-3 py-2 text-sm font-medium text-muted transition-all hover:text-ink hover:bg-primary/5'
          >
            {t.storefront.faq}
          </Link>
        </nav>

        {/* Actions */}
        <div className='flex items-center gap-2'>
          {/* Language Switcher */}
          <LanguageSwitcher locale={locale} />

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Account Link */}
          <Link
            href={accountHref}
            className='rounded-lg px-3 py-2 text-sm font-medium text-muted transition-all hover:text-ink hover:bg-primary/5'
          >
            {user
              ? hasRole(user, Role.SELLER)
                ? t.dashboard.overview
                : t.common.account
              : t.common.signIn}
          </Link>

          {/* Cart Link */}
          <Link
            href='/cart'
            className='relative rounded-xl bg-primary/10 px-3 py-2 text-sm font-semibold text-primary transition-all hover:bg-primary/20 hover:shadow-lg hover:shadow-primary/20'
          >
            <span className='flex items-center gap-2' aria-hidden='true'>
              <svg className='size-5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                <path d='M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z' />
                <path d='M3 6h18' />
                <path d='M16 10a4 4 0 01-8 0' />
              </svg>
              <span className='hidden sm:inline'>{t.storefront.bag}</span>
            </span>
            <CartCount />
          </Link>
        </div>
      </div>
    </header>
  );
}

/**
 * Modern Product Card - Price-forward, asymmetric ready
 */
export function ProductCard({
  product,
  currency,
  dictionary,
  featured = false,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    description: string;
    price: string | number | { toString(): string };
    deliveryDays: number;
    mostOrdered: boolean;
    images: Array<{ secureUrl: string }>;
  };
  currency: string;
  dictionary: Dictionary;
  featured?: boolean;
}) {
  const price = Number(product.price);

  return (
    <article className={cn(
      'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/20 bg-surface',
      featured ? 'card-hover' : 'card-hover-subtle',
      'animate-fade-in-up stagger-1'
    )}>
      {/* Image */}
      <Link
        href={'/services/' + product.slug}
        className='relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10'
        aria-label={product.name + ' - ' + dictionary.storefront.startingAt + ' ' + formatMoney(price, currency)}
      >
        {product.images[0] ? (
          <Image
            src={product.images[0].secureUrl}
            alt={product.name}
            fill
            sizes='(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw'
            unoptimized
            className='object-cover transition-transform duration-700 group-hover:scale-105 animate-fade-in'
            loading='lazy'
          />
        ) : (
          <div className='grid h-full place-items-center text-4xl text-primary/30' aria-hidden='true'>
            <svg className='size-12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
              <rect x='3' y='3' width='18' height='18' rx='2' ry='2' />
              <circle cx='8.5' cy='8.5' r='1.5' />
              <path d='M21 15l-5-5L5 17' />
            </svg>
          </div>
        )}

        {/* Most Ordered Badge */}
        {product.mostOrdered && (
          <span className={cn(
            'absolute left-3 top-3 rounded-full px-3 py-1 text-[0.625rem] font-bold uppercase tracking-wider text-primary-foreground backdrop-blur-sm',
            'badge-primary',
            'animate-scale-in'
          )}>
            {dictionary.storefront.mostOrdered}
          </span>
        )}

        {/* Quick add indicator */}
        <div className='absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300' aria-hidden='true' />
      </Link>

      {/* Content */}
      <div className='flex flex-1 flex-col p-5'>
        <Link href={'/services/' + product.slug} className='focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg'>
          <h3 className='text-lg font-bold text-ink transition-colors group-hover:text-primary line-clamp-1 animate-fade-in'>
            {product.name}
          </h3>
        </Link>

        <p className='mt-2 line-clamp-2 flex-1 text-sm leading-6 text-muted animate-fade-in'>
          {product.description}
        </p>

        <div className='mt-5 flex items-end justify-between gap-3 border-t border-border/20 pt-4'>
          <div>
            <p className='text-[0.625rem] font-semibold uppercase tracking-wider text-muted'>
              {dictionary.storefront.startingAt}
            </p>
            <p className='mt-1 text-2xl font-bold text-ink gradient-text-primary'>
              {formatMoney(price, currency)}
            </p>
          </div>
          <div className='text-right'>
            <p className='text-xs leading-5 text-muted'>{dictionary.storefront.delivery}</p>
            <p className='font-semibold text-ink'>
              {product.deliveryDays} {product.deliveryDays === 1 ? dictionary.shop.day : dictionary.shop.days}
            </p>
          </div>
        </div>

        <AddToCartButton
          dictionary={dictionary}
          product={{
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price,
            deliveryDays: product.deliveryDays,
            imageUrl: product.images[0]?.secureUrl ?? null,
          }}
        />
      </div>
    </article>
  );
}

/**
 * Category Card - Horizontal pill style for scroll
 */
export function CategoryCard({
  category,
  dictionary,
  active = false,
}: {
  category: { id: string; slug: string; name: string; description?: string | null; imageUrl?: string | null };
  dictionary: Dictionary;
  active?: boolean;
}) {
  return (
    <Link
      href={'/services?category=' + encodeURIComponent(category.slug)}
      className={cn(
        'shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 border',
        active
          ? 'text-primary-foreground bg-primary border-primary'
          : 'text-muted hover:text-ink hover:bg-primary/5 hover:border-primary/30 border-transparent'
      )}
    >
      {category.name}
    </Link>
  );
}

/**
 * Timeline Item for How It Works
 */
export function TimelineItem({
  step,
  title,
  description,
  icon,
  isLast = false,
}: {
  step: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  isLast?: boolean;
}) {
  return (
    <div className={cn('relative pl-14 pb-12', isLast ? 'pb-0' : '')}>
      <div className='absolute left-6 top-1 size-3 rounded-full bg-primary border-4 border-background z-10 animate-bounce-subtle' />
      <div className='card-base p-6'>
        <div className='flex items-start gap-4'>
          <div className='shrink-0 inline-flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300'>
            {icon}
          </div>
          <div>
            <div className='flex items-center gap-2'>
              <span className='text-xs font-bold text-primary font-mono'>{step.toString().padStart(2, '0')}</span>
              <h3 className='text-lg font-bold text-ink'>{title}</h3>
            </div>
            <p className='mt-2 text-sm leading-6 text-muted'>{description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Review Card
 */
export function ReviewCard({
  review,
  dictionary,
}: {
  review: { id: string; rating: number; body: string | null; user: { name: string | null }; product: { name: string } };
  dictionary: Dictionary;
}) {
  return (
    <figure className={cn(
      'relative rounded-2xl border border-border/20 bg-surface p-6',
      'card-hover-subtle',
      'animate-fade-in-up'
    )}>
      {/* Quote mark */}
      <div className='absolute top-6 right-6 text-primary/10 animate-float' aria-hidden='true'>
        <svg className='size-16' viewBox='0 0 24 24' fill='currentColor'>
          <path d='M14.017 21v-7.391c0-5.002 3.141-8.39 7.485-9.198.155-.028.311-.044.468-.044 3.866 0 7 3.134 7 7 0 .156-.016.311-.044.467V21h-7.953zm-13.5 0v-7.391c0-5.002 3.141-8.39 7.485-9.198.155-.028.311-.044.468-.044 3.866 0 7 3.134 7 7 0 .156-.016.311-.044.467V21H.517z' />
        </svg>
      </div>

      {/* Rating */}
      <div className='flex items-center gap-1 mb-3' role='img' aria-label={review.rating + ' out of 5 stars'}>
        {Array.from({ length: 5 }, (_, i) => (
          <svg
            key={i}
            className={i < review.rating ? 'size-5 text-amber-400 fill-current animate-bounce-subtle stagger-1' : 'size-5 text-muted/30'}
            viewBox='0 0 24 24'
            aria-hidden='true'
          >
            <path d='M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' />
          </svg>
        ))}
      </div>

      <blockquote className='relative z-10 text-sm leading-7 text-ink'>
        {review.body || dictionary.storefront.greatExperience + ' ' + review.product.name + '.'}
      </blockquote>

      <figcaption className='mt-4 text-xs font-semibold text-muted'>
        {review.user.name || dictionary.storefront.verifiedCustomer}
      </figcaption>
    </figure>
  );
}

/**
 * FAQ Item
 */
export function FAQItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  return (
    <details className='group py-5 animate-fade-in'>
      <summary className='flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink'>
        {question}
        <svg className='size-6 flex-shrink-0 text-primary transition-transform duration-300 group-open:rotate-45' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
          <line x1='12' y1='5' x2='12' y2='19' />
          <line x1='5' y1='12' x2='19' y2='12' />
        </svg>
      </summary>
      <p className='mt-3 max-w-3xl pr-8 text-sm leading-6 text-muted animate-slide-down'>{answer}</p>
    </details>
  );
}

/**
 * Trust Badge
 */
export function TrustBadge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full border border-border/20 bg-background px-3 py-1.5 text-xs font-semibold text-muted transition-all hover:border-primary/30 hover:text-ink',
      'animate-fade-in-up stagger-4'
    )}>
      <span className='inline-flex items-center justify-center size-4 text-primary animate-bounce-subtle'>{icon}</span>
      {label}
    </span>
  );
}

/**
 * Empty State - Invitation to act
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className='empty-state'>
      <div className='empty-state-icon'>{icon}</div>
      <h2 className='empty-state-title'>{title}</h2>
      <p className='empty-state-desc'>{description}</p>
      {action}
    </div>
  );
}

/**
 * Section Header - Consistent across sections
 */
export function SectionHeader({
  kicker,
  title,
  description,
  action,
}: {
  kicker?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className='section-header'>
      <div className='section-header-content'>
        {kicker && (
          <p className='section-header-kicker'>{kicker}</p>
        )}
        <h2 className='section-header-title'>{title}</h2>
        {description && <p className='section-header-desc'>{description}</p>}
      </div>
      {action && <div className='section-header-action'>{action}</div>}
    </div>
  );
}

/**
 * Footer
 */
export function Footer({
  storeName,
  dictionary,
  accountHref,
}: {
  storeName: string;
  dictionary: Dictionary;
  accountHref: string;
}) {
  return (
    <footer className='bg-dark text-white/70 animate-fade-in'>
      <div className='mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-3'>
        <div>
          <Link href='/' className='flex items-center gap-2 font-bold text-white' aria-label={storeName}>
            <div className='inline-flex items-center justify-center size-9 rounded-xl bg-primary text-primary-foreground animate-float'>
              <svg className='size-5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                <path d='M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 002 2z' />
              </svg>
            </div>
            <span className='text-lg'>{storeName}</span>
          </Link>
          <p className='mt-3 max-w-xs text-sm leading-6'>{dictionary.storefront.footerBlurb}</p>
        </div>

        <div>
          <p className='text-sm font-semibold text-white'>{dictionary.storefront.explore}</p>
          <div className='mt-3 grid gap-2 text-sm'>
            <Link href='/services' className='text-white/70 hover:text-white transition-colors'>
              {dictionary.storefront.allServices}
            </Link>
            <Link href='/cart' className='text-white/70 hover:text-white transition-colors'>
              {dictionary.storefront.yourBag}
            </Link>
          </div>
        </div>

        <div>
          <p className='text-sm font-semibold text-white'>{dictionary.storefront.yourAccountTitle}</p>
          <div className='mt-3 grid gap-2 text-sm'>
            <Link href={accountHref} className='text-white/70 hover:text-white transition-colors'>
              {dictionary.common.account}
            </Link>
            <Link href='/register' className='text-white/70 hover:text-white transition-colors'>
              {dictionary.storefront.createAccount}
            </Link>
          </div>
        </div>
      </div>

      <div className='border-t border-white/10'>
        <div className='mx-auto flex max-w-7xl flex-col gap-2 px-5 py-4 text-xs sm:flex-row sm:justify-between'>
          <span>© ' + new Date().getFullYear() + ' ' + storeName + '</span>
          <span className='flex items-center gap-2'>
            <svg className='size-3.5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
              <rect x='1' y='4' width='22' height='16' rx='2' ry='2' />
              <line x1='1' y1='10' x2='23' y2='10' />
              <line x1='10' y1='4' x2='10' y2='20' />
            </svg>
            {dictionary.storefront.secureCheckoutCash}
          </span>
        </div>
      </div>
    </footer>
  );
}