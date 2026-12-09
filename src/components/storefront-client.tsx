"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/components/cart-provider";
import { placeCashOrder } from "@/lib/checkout-client";
import { formatMoney } from "@/lib/money";
import type { Dictionary } from "@/i18n/config";
import { cn } from "@/lib/design-system";

/**
 * Fetch quote from checkout API
 */
async function fetchQuote(input: {
  items: Array<{ productId: string; quantity: number }>;
  couponCode?: string;
  requirements?: string;
}): Promise<Quote> {
  const res = await fetch("/api/checkout/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || data.message || "Failed to get quote");
  }
  return (await res.json()).quote;
}

/**
 * Modern Cart Count Badge
 */
export function CartCount() {
  const { count, ready } = useCart();
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center min-w-[1.5rem] h-[1.5rem] rounded-full",
        "bg-primary text-white text-[0.625rem] font-semibold",
        "transition-transform duration-200",
        ready ? "scale-100" : "scale-0"
      )}
      aria-label="Cart items"
    >
      {ready ? count : "…"}
    </span>
  );
}

/**
 * Modern Add to Cart Button with animation
 */
export function AddToCartButton({
  product,
  dictionary,
  quantity = 1,
}: {
  product: { productId: string; slug: string; name: string; price: number; deliveryDays: number; imageUrl: string | null };
  dictionary: Dictionary;
  quantity?: number;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const [hovered, setHovered] = useState(false);

  function add() {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <button
      onClick={add}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative w-full rounded-xl px-4 py-3.5 text-sm font-semibold",
        "transition-all duration-300",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        added
          ? "bg-success text-white cursor-default"
          : "bg-primary text-white hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 active:scale-[0.98]"
      )}
      disabled={added}
      aria-label={added ? dictionary.shop.added : dictionary.shop.add}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {added ? (
          <>
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            {dictionary.shop.added}
          </>
        ) : (
          <>
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
            </svg>
            {dictionary.shop.add}
          </>
        )}
      </span>
      {/* Ripple effect */}
      <span
        className={cn(
          "absolute inset-0 rounded-xl bg-white/20",
          "transition-opacity duration-300",
          hovered ? "opacity-100" : "opacity-0"
        )}
        aria-hidden="true"
      />
    </button>
  );
}

/**
 * Modern Cart View - Side drawer style
 */
export function CartView({ currency, dictionary }: { currency: string; dictionary: Dictionary }) {
  const { items, ready, subtotal, setQuantity, removeItem } = useCart();

  if (!ready) {
    return (
      <div className="rounded-2xl border border-border/20 bg-surface p-8 text-center">
        <div className="inline-flex items-center justify-center size-12 rounded-full bg-primary/10 text-primary mb-4">
          <svg className="animate-spin size-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
        <p className="text-muted">{dictionary.shop.loadingBag}</p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-border/40 bg-surface p-10 text-center">
        <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary/10 text-primary mb-4">
          <svg className="size-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 01-8 0" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-ink mb-2">{dictionary.shop.bag}</h2>
        <p className="text-muted mb-6">{dictionary.shop.emptyBagHint}</p>
        <Link
          href="/services"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30"
        >
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          {dictionary.shop.browse}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
        {items.map((item) => (
          <article
            key={item.productId}
            className="group relative flex gap-4 rounded-xl border border-border/20 bg-surface p-4 transition-all hover:border-primary/30 hover:shadow-md"
          >
            <Link href={`/services/${item.slug}`} className="relative shrink-0 size-20 rounded-xl overflow-hidden">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt=""
                  width={80}
                  height={80}
                  unoptimized
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="grid size-full place-items-center rounded-xl bg-primary/10 text-2xl text-primary">
                  <svg className="size-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 17" />
                  </svg>
                </div>
              )}
            </Link>

            <div className="min-w-0 flex-1">
              <Link
                href={`/services/${item.slug}`}
                className="font-semibold text-ink hover:text-primary transition-colors line-clamp-1"
              >
                {item.name}
              </Link>
              <p className="mt-1 text-xs text-muted flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {item.deliveryDays} {item.deliveryDays === 1 ? dictionary.shop.day : dictionary.shop.days}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatMoney(item.price, currency)} {dictionary.shop.each}</span>
              </p>

              <div className="mt-3 flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-muted">
                  {dictionary.shop.qty}
                  <select
                    value={item.quantity}
                    onChange={(event) => setQuantity(item.productId, Number(event.target.value))}
                    className="rounded-md border border-border/40 bg-transparent px-2 py-1.5 text-sm text-ink outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    aria-label={`${dictionary.shop.qty} for ${item.name}`}
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((quantity) => (
                      <option key={quantity} value={quantity}>
                        {quantity}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  onClick={() => removeItem(item.productId)}
                  className="flex items-center gap-1.5 text-xs text-error hover:underline transition-colors"
                  aria-label={`${dictionary.shop.remove} ${item.name}`}
                >
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                  {dictionary.shop.remove}
                </button>
              </div>
            </div>

            <div className="shrink-0 text-right">
              <p className="font-bold text-ink">{formatMoney(item.price * item.quantity, currency)}</p>
            </div>
          </article>
        ))}
      </section>

      <aside className="rounded-2xl border border-border/20 bg-surface p-6 space-y-5">
        <h2 className="text-lg font-bold text-ink">{dictionary.shop.summary}</h2>

        <div className="flex justify-between text-sm text-muted">
          <span>{dictionary.shop.subtotal}</span>
          <span>{formatMoney(subtotal, currency)}</span>
        </div>

        <p className="text-xs leading-6 text-muted flex items-center gap-1.5">
          <svg className="size-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4" />
            <path d="M12 8h.01" />
          </svg>
          {dictionary.shop.cashDiscount}
        </p>

        <Link
          href="/checkout"
          className="block rounded-xl bg-primary px-5 py-4 text-center font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30"
        >
          {dictionary.shop.continueCheckout}
        </Link>

        <Link
          href="/services"
          className="block text-center text-sm font-medium text-primary hover:underline"
        >
          {dictionary.shop.continueBrowsing}
        </Link>
      </aside>
    </div>
  );
}

/**
 * Modern Checkout Form
 */
type Quote = {
  lines: Array<{
    productId: string;
    name: string;
    price: number;
    deliveryDays: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  couponCode: string | null;
};

export function CheckoutForm({
  clientName,
  clientEmail,
  dictionary,
}: {
  clientName: string | null;
  clientEmail: string;
  dictionary: Dictionary;
}) {
  const router = useRouter();
  const { items, ready, clear } = useCart();
  const [quoteResult, setQuoteResult] = useState<{ key: string; quote: Quote } | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCouponCode, setAppliedCouponCode] = useState("");
  const [requirements, setRequirements] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const quoteRequestId = useRef(0);
  const quoteKey = JSON.stringify({
    items: items.map(({ productId, quantity }) => ({ productId, quantity })),
    couponCode: appliedCouponCode,
  });
  const quote = quoteResult?.key === quoteKey ? quoteResult.quote : null;

  useEffect(() => {
    const requestId = ++quoteRequestId.current;
    if (!items.length) return () => { quoteRequestId.current += 1; };
    void fetchQuote({
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      couponCode: appliedCouponCode || undefined,
    }).then((nextQuote) => {
      if (requestId === quoteRequestId.current) {
        setQuoteResult({ key: quoteKey, quote: nextQuote });
        setError("");
      }
    }).catch((cause: unknown) => {
      if (requestId === quoteRequestId.current) {
        setQuoteResult(null);
        setError(cause instanceof Error && cause.message ? cause.message : dictionary.shop.quoteFailed);
      }
    });
    return () => { quoteRequestId.current += 1; };
  }, [items, appliedCouponCode, dictionary, quoteKey]);

  async function placeOrder() {
    if (busy || !quote || !items.length) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const order = await placeCashOrder({
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        couponCode: appliedCouponCode || undefined,
        requirements: requirements || undefined,
      });
      clear();
      router.push(`/checkout/success?order=${encodeURIComponent(order.id)}`);
    } catch (e: unknown) {
      setError(e instanceof Error && e.message ? e.message : dictionary.shop.placingFailed);
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="inline-flex items-center justify-center size-12 rounded-full bg-primary/10 text-primary">
          <svg className="animate-spin size-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-border/40 bg-surface p-8 text-center">
        <h2 className="font-semibold text-ink mb-2">{dictionary.shop.emptyBag}</h2>
        <Link
          href="/services"
          className="mt-3 inline-block text-sm text-primary hover:underline"
        >
          {dictionary.shop.browse}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[1fr_360px]">
      <section className="space-y-5">
        {/* Customer Info Card */}
        <div className="rounded-2xl border border-border/20 bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                {dictionary.shop.customer}
              </p>
              <h2 className="mt-1 text-lg font-bold text-ink">
                {clientName || dictionary.shop.yourAccount}
              </h2>
            </div>
            <span className="text-sm text-muted">{clientEmail}</span>
          </div>
          <div className="mt-4 rounded-xl bg-info/10 border border-info/20 p-4 flex items-start gap-3">
            <svg className="size-5 flex-shrink-0 mt-0.5 text-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4" />
              <path d="M12 8h.01" />
            </svg>
            <p className="text-sm text-info/90">{dictionary.shop.cashPending}</p>
          </div>
        </div>

        {/* Requirements Card */}
        <div className="rounded-2xl border border-border/20 bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-bold text-ink">{dictionary.shop.details}</h2>
          <p className="mt-1 text-sm text-muted">{dictionary.shop.detailsHint}</p>
          <textarea
            value={requirements}
            onChange={(event) => setRequirements(event.target.value)}
            maxLength={4000}
            rows={5}
            placeholder={dictionary.shop.requirements}
            className="mt-4 w-full rounded-xl border border-border/40 bg-transparent px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none transition-all"
            aria-label={dictionary.shop.requirements}
          />
          <p className="mt-1 text-right text-xs text-muted">
            {requirements.length}/4000
          </p>
        </div>
      </section>

      <aside className="h-fit rounded-2xl border border-border/20 bg-surface p-5 sm:p-6 sticky top-24">
        <h2 className="text-lg font-bold text-ink">{dictionary.shop.orderSummary}</h2>

        <ul className="mt-4 space-y-3">
          {quote?.lines.map((line) => (
            <li key={line.productId} className="flex justify-between gap-3 text-sm">
              <span className="text-muted">{line.name} × {line.quantity}</span>
              <span className="font-medium">{formatMoney(line.lineTotal, quote.currency)}</span>
            </li>
          ))}
        </ul>

        {/* Coupon Form */}
        <form className="mt-5 border-t border-border/20 pt-4" onSubmit={(event) => { event.preventDefault(); setAppliedCouponCode(couponCode.trim().toUpperCase()); }}>
          <label className="block text-xs font-semibold text-ink mb-2">
            {dictionary.shop.coupon}
          </label>
          <div className="flex gap-2">
            <input
              value={couponCode}
              onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
              className="min-w-0 flex-1 rounded-lg border border-border/40 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              placeholder={dictionary.shop.enterCode}
              aria-label={dictionary.shop.coupon}
            />
            <button
              type="submit"
              disabled={!couponCode.trim()}
              className="rounded-lg border border-primary px-3 py-2 text-sm font-semibold text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors hover:bg-primary/5"
            >
              {dictionary.shop.apply}
            </button>
          </div>
        </form>

        {notice && (
          <p role="status" className="mt-3 text-xs text-success flex items-center gap-1.5">
            <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            {notice}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-error/10 border border-error/20 px-3 py-2 text-xs text-error flex items-center gap-1.5">
            <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {error}
          </p>
        )}

        <dl className="mt-5 space-y-2 border-t border-border/20 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">{dictionary.shop.subtotal}</dt>
            <dd>{quote ? formatMoney(quote.subtotal, quote.currency) : "—"}</dd>
          </div>
          {quote && quote.discount > 0 && (
            <div className="flex justify-between text-success">
              <dt>{dictionary.shop.discount}</dt>
              <dd>−{formatMoney(quote.discount, quote.currency)}</dd>
            </div>
          )}
          <div className="flex justify-between pt-2 text-base font-bold">
            <dt>{dictionary.shop.total}</dt>
            <dd>{quote ? formatMoney(quote.total, quote.currency) : "—"}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => void placeOrder()}
          className="mt-5 w-full rounded-xl bg-primary px-5 py-4 font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 disabled:cursor-wait disabled:opacity-50"
          disabled={busy || !quote}
          aria-busy={busy}
        >
          {busy ? dictionary.shop.placing : dictionary.shop.placeOrder}
        </button>

        <p className="mt-3 text-center text-[0.625rem] leading-5 text-muted">
          {dictionary.shop.agreement}
        </p>
      </aside>
    </div>
  );
}
