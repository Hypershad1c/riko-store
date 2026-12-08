import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';
import { currentUser, hasRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { PageHeading } from '@/components/dashboard-shell';
import { formatMoney } from '@/lib/money';
import { getDictionary, getLocale, type Dictionary } from '@/i18n/config';
import { buildOrderWhere, getOrderPageWindow, isOrderStatus } from '@/lib/dashboard-quality';

const PAGE_SIZE = 25;

type SearchParam = string | string[] | undefined;
type SearchParams = Promise<Record<string, SearchParam>>;

function singleParam(value: SearchParam): string | undefined {
  return typeof value === 'string' ? value : value?.length === 1 ? value[0] : undefined;
}

function statusOptions(t: Dictionary) {
  return [
    { value: '', label: t.common.all },
    { value: 'NOT_CONFIRMED', label: t.order.notConfirmed },
    { value: 'CONFIRMED', label: t.order.confirmed },
    { value: 'DELIVERED', label: t.order.delivered },
    { value: 'REFUSE_DELIVERY', label: t.order.refuseDelivery },
    { value: 'CANCELLED', label: t.order.cancelled },
  ];
}

function paymentOptions(t: Dictionary) {
  return [
    { value: '', label: t.common.all },
    { value: 'paid', label: t.order.paid },
    { value: 'unpaid', label: t.order.unpaid },
  ];
}

function sortOptions(t: Dictionary) {
  return [
    { value: 'createdAt-desc', label: t.dashboard.orderNewest },
    { value: 'createdAt-asc', label: t.dashboard.orderOldest },
    { value: 'total-desc', label: t.dashboard.orderTotalHigh },
    { value: 'total-asc', label: t.dashboard.orderTotalLow },
  ];
}

function attentionOptions(t: Dictionary) {
  return [
    { value: '', label: t.dashboard.orderAttentionAll },
    { value: 'needs_confirmation', label: t.dashboard.needsConfirmation },
    { value: 'not_delivered', label: t.dashboard.notDelivered },
    { value: 'overdue', label: t.dashboard.overdue },
  ];
}

export default async function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await currentUser();
  if (!user) redirect('/login');
  if (!hasRole(user, Role.SELLER)) redirect('/');

  const params = await searchParams;
  const locale = await getLocale();
  const t = getDictionary(locale);

  const q = singleParam(params.q)?.trim().slice(0, 100) || '';
  const customer = singleParam(params.customer)?.trim().slice(0, 100) || '';
  const statusParam = singleParam(params.status);
  const status = isOrderStatus(statusParam) ? statusParam : undefined;
  const paymentParam = singleParam(params.payment);
  const payment = paymentParam === 'paid' ? true : paymentParam === 'unpaid' ? false : undefined;
  const from = singleParam(params.from);
  const to = singleParam(params.to);
  const sortParam = singleParam(params.sort);
  const sortValue = sortParam === 'createdAt-asc' || sortParam === 'total-desc' || sortParam === 'total-asc'
    ? sortParam
    : 'createdAt-desc';
  const sort = sortValue === 'createdAt-asc' ? { createdAt: 'asc' as const }
    : sortValue === 'total-desc' ? { total: 'desc' as const }
    : sortValue === 'total-asc' ? { total: 'asc' as const }
    : { createdAt: 'desc' as const };

  const attentionParam = singleParam(params.attention);
  const attention = attentionParam && ['needs_confirmation', 'not_delivered', 'overdue'].includes(attentionParam)
    ? attentionParam
    : undefined;
  const parsedOverdueDays = Number.parseInt(singleParam(params.overdueDays) || '14', 10);
  const overdueDays = Number.isFinite(parsedOverdueDays) ? Math.min(365, Math.max(1, parsedOverdueDays)) : 14;
  const where = buildOrderWhere({ q, customer, status, payment: paymentParam, from, to, attention, overdueDays: String(overdueDays) });
  const requestNow = new Date();

  // Fetch alert counts for the dashboard
  const [statusCounts, overdueCount, totalCount] = await Promise.all([
    prisma.order.groupBy({
      by: ['status'],
      where: { status: { in: ['NOT_CONFIRMED', 'CONFIRMED'] } },
      _count: { status: true },
    }),
    prisma.order.count({
      where: buildOrderWhere({ attention: 'overdue', overdueDays: '14' }, requestNow),
    }),
    prisma.order.count({ where }),
  ]);

  const needsConfirmationCount = statusCounts.find(a => a.status === 'NOT_CONFIRMED')?._count.status || 0;
  const confirmedCount = statusCounts.find(a => a.status === 'CONFIRMED')?._count.status || 0;
  const notDeliveredCount = needsConfirmationCount + confirmedCount;

  const { page, skip, take, totalPages } = getOrderPageWindow(singleParam(params.page), totalCount, PAGE_SIZE);
  const orders = await prisma.order.findMany({
    where,
    orderBy: sort,
    skip,
    take,
    include: { buyer: { select: { name: true, email: true } }, items: true },
  });
  const hasActiveFilters = Boolean(q || customer || status || payment !== undefined || from || to || attention || sortValue !== 'createdAt-desc');

  function buildHref(overrides: Record<string, string | undefined>) {
    const sp = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      const singleValue = singleParam(value);
      if (singleValue) sp.set(key, singleValue);
    }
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
          {t.dashboard.overdue || "Overdue"} (&gt;14d): <b> {overdueCount}</b>
        </Link>
      </div>

      {/* Filters */}
      <form method="get" aria-label={t.dashboard.orderFilters} className="mb-6 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="sm:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.orderSearch}</span>
            <input
              name="q"
              type="search"
              defaultValue={q}
              placeholder={t.dashboard.orderSearchPlaceholder}
              autoComplete="off"
              className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>

          <label className="sm:col-span-2">
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.orderCustomer}</span>
            <input
              name="customer"
              type="search"
              defaultValue={customer}
              placeholder={t.dashboard.orderCustomerPlaceholder}
              autoComplete="off"
              className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
            />
          </label>

          <label>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.orderStatus}</span>
            <select name="status" defaultValue={status || ''} className="w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]">
              {statusOptions(t).map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </label>

          <label>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.orderPayment}</span>
            <select name="payment" defaultValue={payment === true ? 'paid' : payment === false ? 'unpaid' : ''} className="w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]">
              {paymentOptions(t).map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </label>

          <label>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.orderFromDate}</span>
            <input name="from" type="date" defaultValue={from || ''} className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]" />
          </label>

          <label>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.orderToDate}</span>
            <input name="to" type="date" defaultValue={to || ''} className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]" />
          </label>

          <label>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.sortOrdersBy}</span>
            <select name="sort" defaultValue={sortValue} className="w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]">
              {sortOptions(t).map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </label>

          <label>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.orderAttention}</span>
            <select name="attention" defaultValue={attention || ''} className="w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]">
              {attentionOptions(t).map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </label>

          <label>
            <span className="mb-1 block text-xs font-semibold text-[var(--color-muted)]">{t.dashboard.overdueDays}</span>
            <input name="overdueDays" type="number" min="1" max="365" defaultValue={overdueDays} className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]" />
          </label>

          <div className="flex flex-wrap items-end gap-3 sm:col-span-2 lg:col-span-4">
            <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-5 py-2.5 font-semibold text-white transition hover:bg-[var(--color-primary-hover)]">
              {t.shop.applyFilters}
            </button>
            <Link href="/dashboard/orders" className="rounded-xl border border-[var(--color-border)]/40 px-5 py-2.5 font-semibold text-[var(--color-muted)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-ink)]">
              {t.shop.clearFilters}
            </Link>
          </div>
        </div>
      </form>

      {/* Results count */}
      <p className="mb-4 text-sm text-[var(--color-muted)]">
        <b className="text-[var(--color-ink)]">{totalCount}</b> {totalCount === 1 ? t.dashboard.orderCountSingular : t.dashboard.orderCountPlural} {t.dashboard.found}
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
                      t.dashboard.orderId,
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
                  {t.dashboard.pageLabel} {page} {t.dashboard.ofLabel} {totalPages}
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
            <p className="text-[var(--color-muted)]">{hasActiveFilters ? t.dashboard.noMatchingOrders : t.dashboard.noOrders}</p>
            {hasActiveFilters && (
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
