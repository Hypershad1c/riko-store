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
    { label: t.dashboard.productsCard, value: products, href: '/dashboard/products', note: t.dashboard.catalogManagement },
    { label: t.dashboard.allOrders, value: orders, href: '/dashboard/orders', note: pendingOrders + ' ' + t.dashboard.needConfirmation },
    ...(hasRole(user, Role.ADMIN) ? [{ label: t.dashboard.storeSettings, value: '—', href: '/dashboard/settings', note: t.dashboard.brandCurrency }] : []),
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
            className='rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-6 transition hover:-translate-y-0.5 hover:shadow-lg'
          >
            <p className='text-sm font-medium text-[var(--color-muted)]'>{card.label}</p>
            <p className='mt-3 text-4xl font-bold text-[var(--color-ink)]'>{card.value}</p>
            <p className='mt-3 text-xs text-[var(--color-muted)]'>{card.note}</p>
          </Link>
        ))}
      </div>
      <section className='mt-8 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-6'>
        <h2 className='font-semibold text-[var(--color-ink)]'>{t.dashboard.orderOperations}</h2>
        <p className='mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]'>{t.dashboard.orderOperationsDescription}</p>
      </section>
    </>
  );
}
