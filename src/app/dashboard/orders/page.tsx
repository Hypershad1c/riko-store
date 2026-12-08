import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';
import { currentUser, hasRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { PageHeading } from '@/components/dashboard-shell';
import { formatMoney } from '@/lib/money';
import { getDictionary, getLocale } from '@/i18n/config';

const PAGE_SIZE = 25;

type SearchParams = Promise<{
  q?: string;
  customer?: string;
  status?: string;
  payment?: string;
  from?: string;
  to?: string;
  page?: string;
  sort?: string;
  attention?: string;
  overdueDays?: string;
}>;

function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return isNaN(d.getTime()) ? undefined : d;
}

function statusOptions(t: any) {
  return [
    { value: '', label: t.common.all },
    { value: 'NOT_CONFIRMED', label: t.order.notConfirmed },
    { value: 'CONFIRMED', label: t.order.confirmed },
    { value: 'DELIVERED', label: t.order.delivered },
    { value: 'REFUSE_DELIVERY', label: t.order.refuseDelivery },
    { value: 'CANCELLED', label: t.order.cancelled },
  ];
}

function paymentOptions(t: any) {
  return [
    { value: '', label: t.common.all },
    { value: 'paid', label: t.order.paid },
    { value: 'unpaid', label: t.order.unpaid },
  ];
}

function sortOptions(t: any) {
  return [
    { value: 'createdAt-desc', label: t.shop.featured },
    { value: 'createdAt-asc', label: t.shop.priceLow },
    { value: 'total-desc', label: t.shop.priceHigh },
  ];
}

export default async function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await currentUser();
  if (!user) redirect('/login');
  if (!hasRole(user, Role.SELLER)) redirect('/');

  const params = await searchParams;
  const locale = await getLocale();
  const t = getDictionary(locale);

  const q = params.q?.trim().slice(0, 100) || '';
  const customer = params.customer?.trim().slice(0, 100) || '';
  const status = params.status && ['NOT_CONFIRMED', 'CONFIRMED', 'DELIVERED', 'REFUSE_DELIVERY', 'CANCELLED'].includes(params.status)
    ? params.status
    : undefined;
  const payment = params.payment === 'paid' ? true : params.payment === 'unpaid' ? false : undefined;
  const from = parseDate(params.from);
  const to = parseDate(params.to);
  const page = Math.max(1, parseInt(params.page || '1', 10));
  const sort = params.sort === 'createdAt-asc' ? { createdAt: 'asc' as const }
    : params.sort === 'total-desc' ? { total: 'desc' as const }
    : { createdAt: 'desc' as const };

  const attention = params.attention && ['needs_confirmation', 'not_delivered', 'overdue', 'unread_messages'].includes(params.attention)
    ? params.attention
    : undefined;
  const overdueDays = params.overdueDays ? Math.max(1, parseInt(params.overdueDays, 10)) : 14;

  const where: any = {};
  if (q) {
    where.OR = [
      { id: { contains: q, mode: 'insensitive' } },
      { buyerName: { contains: q, mode: 'insensitive' } },
      { buyerEmail: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (customer) {
    where.AND = [...(where.AND || []), { OR: [
      { buyerName: { contains: customer, mode: 'insensitive' } },
      { buyerEmail: { contains: customer, mode: 'insensitive' } },
    ] }];
  }
  if (status) where.status = status;
  if (payment !== undefined) where.paid = payment;
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = from;
    if (to) where.createdAt.lte = to;
  }

  // Attention filter
  if (attention === 'needs_confirmation') {
    where.status = 'NOT_CONFIRMED';
  } else if (attention === 'not_delivered') {
    where.status = { in: ['NOT_CONFIRMED', 'CONFIRMED'] };
  } else if (attention === 'overdue') {
    const overdueDate = new Date(Date.now() - overdueDays * 24 * 60 * 60 * 1000);
    where.createdAt = { lte: overdueDate };
    where.status = { in: ['NOT_CONFIRMED', 'CONFIRMED'] };
  } else if (attention === 'unread_messages') {
    // This would need a subquery - for now we'll handle it differently
    where.status = { in: ['NOT_CONFIRMED', 'CONFIRMED'] };
  }

  // Fetch alert counts for the dashboard
  const [statusCounts, overdueCount] = await Promise.all([
    prisma.order.groupBy({
      by: ['status'],
      where: { status: { in: ['NOT_CONFIRMED', 'CONFIRMED'] } },
      _count: { status: true },
    }),
    prisma.order.count({
      where: {
        status: { in: ['NOT_CONFIRMED', 'CONFIRMED'] },
        createdAt: { lte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  const needsConfirmationCount = statusCounts.find(a => a.status === 'NOT_CONFIRMED')?._count.status || 0;
  const confirmedCount = statusCounts.find(a => a.status === 'CONFIRMED')?._count.status || 0;
  const notDeliveredCount = needsConfirmationCount + confirmedCount;

  const [orders, totalCount] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: sort,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { buyer: { select: { name: true, email: true } }, items: true },
    }),
    prisma.order.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  function buildHref(overrides: Record<string, string | undefined>) {
    const sp = new URLSearchParams(params as any);
    for (const [key, value] of Object.entries(overrides)) {
      if (value === undefined || value === '') sp.delete(key);
      else sp.set(key, value);
    }
    return '/dashboard/orders?' + sp.toString();
  }

  return (
    <>
      <PageHeading title={t.dashboard.orders} description={t.dashboard.orderDescription} />

      {/* Alert Badges */}
      <div className="mb-6 flex flex-wrap gap-2" role="region" aria-label="Order alerts">
        <Link
          href={buildHref({ attention: "needs_confirmation", page: undefined })}
          className="rounded-xl border-2 border-[var(--color-warning)]/50 bg-[var(--color-warning)]/10 px-4 py-2.5 text-sm font-semibold text-[var(--color-warning)] hover:bg-[var(--color-warning)]/20 transition"
        >
          {t.dashboard.needsConfirmation || "Awaiting confirmation"}: <b> {needsConfirmationCount} </b>
        </Link>
        <Link
          href={buildHref({ attention: "not_delivered", page: undefined })}
          className="rounded-xl border-2 border-[var(--color-primary)]/50 bg-[var(--color-primary)]/10 px-4 py-2.5 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20 transition"
        >
          {t.dashboard.notDelivered || "Not delivered"}: <b>{notDeliveredCount}</b>
        </Link>
        <Link
          href={buildHref({ attention: "overdue", page: undefined })}
          className="rounded-xl border-2 border-[var(--color-error)]/50 bg-[var(--color-error)]/10 px-4 py-2.5 text-sm font-semibold text-[var(--color-error)] hover:bg-[var(--color-error)]/20 transition"
        >
          {t.dashboard.overdue || "Overdue"} (\u003E14d): <b> {overdueCount}</b>
        </Link>
      </div>

      {/* Filters */}
      <form method="get" className="mb-6 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <label className="sm:col-span-2">
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.shop.search}</span>
            <input
              name="q"
              value={q}
              placeholder={t.shop.search}
              className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>

          <label className="sm:col-span-2 lg:col-span-2">
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.dashboard.orderCustomer}</span>
            <input
              name="customer"
              value={customer}
              placeholder={t.dashboard.orderCustomer}
              className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>

          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.dashboard.orderStatus}</span>
            <select
              name="status"
              value={status || ''}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            >
              {statusOptions(t).map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.dashboard.orderPayment}</span>
            <select
              name="payment"
              value={payment === true ? 'paid' : payment === false ? 'unpaid' : ''}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            >
              {paymentOptions(t).map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.shop.minPrice || 'From'}</span>
            <input
              name="from"
              type="date"
              value={params.from || ''}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>

          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.shop.maxPrice || 'To'}</span>
            <input
              name="to"
              type="date"
              value={params.to || ''}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>

          <label>
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.shop.sortBy}</span>
            <select
              name="sort"
              value={Object.entries(sort)[0]?.join('-') || 'createdAt-desc'}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            >
              {sortOptions(t).map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>

          <label className="lg:col-span-2">
            <span className="block text-xs font-semibold text-[var(--color-muted)] mb-1">{t.dashboard.overdueDays}</span>
            <input
              name="overdueDays"
              type="number"
              min="1"
              max="365"
              value={overdueDays}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>

          <div className="lg:col-span-6 flex flex-wrap items-end gap-3">
            <button
              type="submit"
              className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
            >
              {t.shop.applyFilters}
            </button>
            <Link
              href="/dashboard/orders"
              className="rounded-xl border border-[var(--color-border)]/40 px-5 py-2.5 font-semibold text-[var(--color-muted)] transition hover:text-[var(--color-ink)] hover:border-[var(--color-primary)]"
            >
              {t.shop.clearFilters}
            </Link>
          </div>
        </div>
      </form>

      {/* Results count */}
      <p className="mb-4 text-sm text-[var(--color-muted)]">
        <b className="text-[var(--color-ink)]">{totalCount}</b> {totalCount === 1 ? t.shop.service : t.shop.services} {t.shop.found}
      </p>

      {/* Orders table */}
      <div className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] overflow-hidden">
        {orders.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[var(--color-border)]/25 text-xs uppercase text-[var(--color-muted)]">
                  <tr>
                    {[
                      t.dashboard.orderCustomer,
                      t.dashboard.orderServices,
                      t.dashboard.orderTotal,
                      t.dashboard.orderStatus,
                      t.dashboard.orderPayment,
                      t.dashboard.orderDate,
                    ].map((label) => (
                      <th key={label} className="px-4 py-3 font-semibold">{label}</th>
                    ))}
                    <th className="px-4 py-3 font-semibold">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]/15">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className={`hover:bg-[var(--background)] ${
                        order.status === 'NOT_CONFIRMED' ? 'bg-[var(--color-warning)]/5' :
                        order.status === 'CONFIRMED' ? 'bg-[var(--color-primary)]/5' :
                        ''}`}
                    >
                      <td className="px-4 py-4">
                        <Link
                          className="font-semibold text-[var(--color-primary)] hover:underline"
                          href={'/dashboard/orders/' + order.id}
                        >
                          {order.id.slice(-9)}
                        </Link>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium">{order.buyer?.name || order.buyerName || t.common.customer}</p>
                        <p className="text-xs text-[var(--color-muted)]">{order.buyer?.email || order.buyerEmail}</p>
                      </td>
                      <td className="max-w-56 px-4 py-4">
                        {order.items.map((item) => item.productName + ' x ' + item.quantity).join(', ')}
                      </td>
                      <td className="px-4 py-4 font-semibold">{formatMoney(Number(order.total), order.currency)}</td>
                      <td className="px-4 py-4">
                        {({
                          NOT_CONFIRMED: t.order.notConfirmed,
                          CONFIRMED: t.order.confirmed,
                          DELIVERED: t.order.delivered,
                          REFUSE_DELIVERY: t.order.refuseDelivery,
                          CANCELLED: t.order.cancelled,
                        } as const)[order.status]}
                      </td>
                      <td className="px-4 py-4">{order.paid ? t.order.paid : t.order.unpaid}</td>
                      <td className="px-4 py-4 text-xs text-[var(--color-muted)]">{order.createdAt.toLocaleDateString()}</td>
                      <td className="px-4 py-4">
                        <Link
                          href={'/dashboard/orders/' + order.id}
                          className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                        >
                          {t.common.view}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="flex items-center justify-between gap-4 border-t border-[var(--color-border)]/25 p-4" aria-label="Pagination">
                <p className="text-sm text-[var(--color-muted)]">
                  {t.shop.service || 'Page'} {page} {t.shop.of || 'of'} {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  {page > 1 && (
                    <Link
                      href={buildHref({ page: String(page - 1) })}
                      className="rounded-lg border border-[var(--color-border)]/40 px-3 py-1.5 text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-primary)] transition"
                    >
                      &larr; {t.common.previous || 'Previous'}
                    </Link>
                  )}
                  {page < totalPages && (
                    <Link
                      href={buildHref({ page: String(page + 1) })}
                      className="rounded-lg border border-[var(--color-border)]/40 px-3 py-1.5 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-primary)] transition"
                    >
                      {t.common.next || 'Next'} &rarr;
                    </Link>
                  )}
                </div>
              </nav>
            )}
          </>
        ) : (
          <div className="p-12 text-center">
            <p className="text-[var(--color-muted)]">{t.dashboard.noOrders}</p>
            {(q || status || payment || from || to) && (
              <Link
                href="/dashboard/orders"
                className="mt-3 inline-block text-sm font-semibold text-[var(--color-primary)] hover:underline"
              >
                {t.shop.clearFilters}
              </Link>
            )}
          </div>
        )}
      </div>
    </>
  );
}
