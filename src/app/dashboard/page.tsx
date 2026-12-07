import Link from 'next/link';
import { Role } from '@prisma/client';
import { redirect } from 'next/navigation';
import { currentUser, hasRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { PageHeading } from '@/components/dashboard-shell';
import { getDictionary, getLocale } from '@/i18n/config';

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect('/login');
  if (!hasRole(user, Role.SELLER)) redirect('/');
  const [products, orders, pendingOrders, locale] = await Promise.all([
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'NOT_CONFIRMED' } }),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  const cards = [
    { label: t.dashboard.productsCard, value: products, href: '/dashboard/products', note: t.dashboard.catalogManagement, icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m20 7-8-4-8 4m16 0-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg> },
    { label: t.dashboard.allOrders, value: orders, href: '/dashboard/orders', note: pendingOrders + ' ' + t.dashboard.needConfirmation, icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M8 4h8a2 2 0 0 1 2 2v15H6V6a2 2 0 0 1 2-2Z" /><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3" /></svg> },
    ...(hasRole(user, Role.ADMIN) ? [{ label: t.dashboard.storeSettings, value: '—', href: '/dashboard/settings', note: t.dashboard.brandCurrency, icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a7 7 0 0 1-1.3.7l-.3 1.8h-2.8l-.3-1.8a7 7 0 0 1-1.3-.7l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.5l-1.4-1.1 1.4-2.4 1.7.7a7 7 0 0 1 1.3-.7l.3-1.8h2.8l.3 1.8a7 7 0 0 1 1.3.7l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.5Z" /></svg> }] : []),
  ];
  return (
    <>
      <PageHeading
        title={t.dashboard.greeting + (user.name ? ', ' + user.name.split(' ')[0] : '')}
        description={t.dashboard.overviewDescription}
      />
      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className='dashboard-stat-card group rounded-2xl border border-[var(--color-border)]/60 bg-[var(--surface)] p-6'
          >
            <div className='flex items-start justify-between gap-4'>
              <p className='text-sm font-semibold text-[var(--color-muted)]'>{card.label}</p>
              <span className='dashboard-stat-icon grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary'>
                <span className='size-5'>{card.icon}</span>
              </span>
            </div>
            <p className='mt-5 text-4xl font-bold tracking-tight text-[var(--color-ink)]'>{card.value}</p>
            <p className='dashboard-stat-note mt-4 flex items-center gap-2 border-t border-border/35 pt-3 text-xs text-[var(--color-muted)]'>
              <span className='size-1.5 rounded-full bg-primary' aria-hidden='true' />
              <span className='min-w-0 flex-1'>{card.note}</span>
              <svg className='size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' aria-hidden='true'><path d='M5 12h14m-6-6 6 6-6 6' /></svg>
            </p>
          </Link>
        ))}
      </div>
      <section className='dashboard-operations mt-8 rounded-2xl border border-[var(--color-border)]/60 bg-[var(--surface)] p-6 sm:p-7'>
        <h2 className='font-semibold text-[var(--color-ink)]'>{t.dashboard.orderOperations}</h2>
        <p className='mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]'>{t.dashboard.orderOperationsDescription}</p>
      </section>
    </>
  );
}
