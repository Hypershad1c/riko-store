const fs = require("fs");
const content = `"use client";

import { FormEvent, useState } from "react";
import { PageHeading } from "@/components/dashboard-shell";
import { cn } from "@/lib/design-system";
import type { Dictionary } from "@/i18n/config";

type Option = { id: string; name: string };
type Coupon = { id: string; code: string; discountType: "PERCENTAGE" | "FIXED"; value: string | number; scope: "PRODUCT" | "CATEGORY" | "CART"; productId: string | null; categoryId: string | null; expiresAt: string | null; maxUses: number | null; uses: number; onePerClient: boolean; active: boolean; deletedAt: string | null };
type CouponForm = { code: string; discountType: "PERCENTAGE" | "FIXED"; value: string; scope: "PRODUCT" | "CATEGORY" | "CART"; productId: string; categoryId: string; expiresAt: string; maxUses: string; onePerClient: boolean; active: boolean };
const blank = { code: "", discountType: "PERCENTAGE", value: "10", scope: "CART", productId: "", categoryId: "", expiresAt: "", maxUses: "", onePerClient: false, active: true };

export function CouponManager({ initialCoupons, products, categories, dictionary, locale }: { initialCoupons: Coupon[]; products: Option[]; categories: Option[]; dictionary: Dictionary; locale: string }) {
  const t = dictionary;
  const [coupons, setCoupons] = useState(initialCoupons);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function reload() {
    const response = await fetch("/api/admin/coupons");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? t.dashboard.noCoupons);
    setCoupons(data.coupons);
  }

  function startEdit(item) {
    setEditing(item.id);
    setForm({ code: item.code, discountType: item.discountType, value: String(item.value), scope: item.scope, productId: item.productId ?? "", categoryId: item.categoryId ?? "", expiresAt: item.expiresAt ? new Date(item.expiresAt).toISOString().slice(0, 16) : "", maxUses: item.maxUses ? String(item.maxUses) : "", onePerClient: item.onePerClient, active: item.active });
    setError("");
    setMessage("");
  }

  function reset() {
    setEditing("");
    setForm({ ...blank });
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const payload = { ...form, value: Number(form.value), productId: form.scope === "PRODUCT" ? form.productId || null : null, categoryId: form.scope === "CATEGORY" ? form.categoryId || null : null, expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null, maxUses: form.maxUses ? Number(form.maxUses) : null };
    try {
      const response = await fetch(editing ? "/api/admin/coupons/" + editing : "/api/admin/coupons", {
        method: editing ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? t.dashboard.savingCoupon);
      await reload();
      reset();
      setMessage(editing ? t.dashboard.couponUpdated : t.dashboard.couponCreated);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.dashboard.savingCoupon);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(t.dashboard.confirmDeleteCoupon.replace("{code}", item.code))) return;
    const response = await fetch("/api/admin/coupons/" + item.id, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? t.dashboard.couponDeleted);
    else {
      await reload();
      setMessage(t.dashboard.couponDeleted);
    }
  }

  return (
    <>
      <PageHeading title={t.dashboard.couponsTitle} description={t.dashboard.couponsDescription} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)]">
        <section className="space-y-3">
          {coupons.map((item) => (
            <article key={item.id} className={"rounded-2xl border bg-surface p-5 transition-all duration-300 hover:border-primary/30 hover:shadow-md " + (item.deletedAt ? "border-dashed border-border/50 opacity-65" : "border-border/25")}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-mono font-bold text-ink">{item.code}</h2>
                    <span className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                      item.active && !item.deletedAt
                        ? "bg-success/10 text-success"
                        : "bg-muted/10 text-muted"
                    )}>
                      {item.active && !item.deletedAt ? t.common.active : t.common.inactive}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {item.discountType === "PERCENTAGE" ? item.value + "% " + t.dashboard.percent : Number(item.value).toFixed(2) + " " + t.dashboard.amount}
                    · {item.scope.toLowerCase()} · {item.uses}{item.maxUses ? " / " + item.maxUses : " " + t.common.uses}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {item.expiresAt ? t.dashboard.expiry + " " + new Date(item.expiresAt).toLocaleString() : t.dashboard.unlimited}
                    {item.onePerClient ? " · " + t.dashboard.oneUsePerClient : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(item)}
                    className="rounded-xl border border-border/25 bg-transparent px-4 py-2 text-sm font-medium text-muted transition-all hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                  >
                    {item.deletedAt ? t.common.restore + " / " + t.common.edit : t.common.edit}
                  </button>
                  {!item.deletedAt && (
                    <button
                      onClick={() => void remove(item)}
                      className="rounded-xl border border-error/30 bg-transparent px-4 py-2 text-sm font-medium text-error transition-all hover:bg-error/5 hover:border-error"
                    >
                      {t.dashboard.softDelete}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
          {!coupons.length && <Empty text={t.dashboard.noCoupons} />}
        </section>
        <section className="h-fit rounded-2xl border border-border/25 bg-surface p-5 animate-fade-in">
          <div className="flex justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-primary">{t.dashboard.discounts}</p>
              <h2 className="mt-1 text-xl font-bold text-ink">{editing ? t.dashboard.editCoupon : t.dashboard.addCoupon}</h2>
            </div>
            {editing && <button onClick={reset} className="text-sm text-primary hover:underline">{t.common.cancel}</button>}
          </div>
          <form className="mt-5 space-y-4" onSubmit={save}>
            <Field label={t.dashboard.couponCode}>
              <input required minLength={3} maxLength={32} value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} className="input-default" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.dashboard.discountType}>
                <select value={form.discountType} onChange={(event) => setForm({ ...form, discountType: event.target.value })} className="input-default">
                  <option value="PERCENTAGE">{t.dashboard.percentage}</option>
                  <option value="FIXED">{t.dashboard.fixedAmount}</option>
                </select>
              </Field>
              <Field label={form.discountType === "PERCENTAGE" ? t.dashboard.percent : t.dashboard.amount}>
                <input type="number" step="0.01" min="0.01" max={form.discountType === "PERCENTAGE" ? "100" : undefined} required value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} className="input-default" />
              </Field>
            </div>
            <Field label={t.dashboard.appliesTo}>
              <select value={form.scope} onChange={(event) => setForm({ ...form, scope: event.target.value })} className="input-default">
                <option value="CART">{t.dashboard.entireCart}</option>
                <option value="PRODUCT">{t.dashboard.oneProduct}</option>
                <option value="CATEGORY">{t.dashboard.oneCategory}</option>
              </select>
            </Field>
            {form.scope === "PRODUCT" && (
              <Field label={t.dashboard.selectProduct}>
                <select required value={form.productId} onChange={(event) => setForm({ ...form, productId: event.target.value })} className="input-default">
                  <option value="">{t.dashboard.selectProduct}</option>
                  {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                </select>
              </Field>
            )}
            {form.scope === "CATEGORY" && (
              <Field label={t.dashboard.couponSelectCategory}>
                <select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} className="input-default">
                  <option value="">{t.dashboard.couponSelectCategory}</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </Field>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.dashboard.expiry}>
                <input type="datetime-local" value={form.expiresAt} onChange={(event) => setForm({ ...form, expiresAt: event.target.value })} className="input-default" />
              </Field>
              <Field label={t.dashboard.maximumUses}>
                <input type="number" min="1" value={form.maxUses} onChange={(event) => setForm({ ...form, maxUses: event.target.value })} placeholder={t.dashboard.unlimited} className="input-default" />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={form.onePerClient} onChange={(event) => setForm({ ...form, onePerClient: event.target.checked })} className="size-4 rounded border-border/40 text-primary focus:ring-primary" />
              {t.dashboard.oneUsePerClient}
            </label>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} className="size-4 rounded border-border/40 text-primary focus:ring-primary" />
              {t.dashboard.couponActive}
            </label>
            {error && <Notice kind="error">{error}</Notice>}
            {message && <Notice>{message}</Notice>}
            <button disabled={busy} className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 disabled:opacity-60 disabled:cursor-not-allowed">
              {busy ? t.dashboard.savingCoupon : editing ? t.dashboard.saveCoupon : t.dashboard.createCoupon}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}

function Field({ label, children }) {
  return (
    <label className="block text-sm font-semibold text-ink">
      {label}
      <span className="mt-1.5 block">
        {children}
      </span>
    </label>
  );
}

function Notice({ children, kind = "success" }) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-3 py-2 text-sm",
        kind === "error"
          ? "bg-error/10 border border-error/20 text-error"
          : "bg-success/10 border border-success/20 text-success"
      )}
    >
      {children}
    </p>
  );
}

function Empty({ text }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border/40 bg-surface p-8 text-center text-sm text-muted">
      {text}
    </div>
  );
}
`;
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\coupon-manager.tsx", content, "utf8");
console.log("Done");
