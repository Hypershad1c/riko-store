const fs = require("fs");
const content = `"use client";

import { FormEvent, useState } from "react";
import type { Role } from "@prisma/client";
import Image from "next/image";
import { PageHeading } from "@/components/dashboard-shell";
import { cn } from "@/lib/design-system";
import type { Dictionary } from "@/i18n/config";

type ImageItem = { publicId: string; secureUrl: string; position: number };
type Product = { id: string; name: string; description: string; price: string | number; deliveryDays: number; visible: boolean; mostOrdered: boolean; deletedAt: string | null; categoryId: string; category?: { name: string }; images: ImageItem[] };
type Category = { id: string; name: string };
const blank = { name: "", description: "", price: "", deliveryDays: "3", categoryId: "", visible: false, mostOrdered: false, images: [] as ImageItem[] };

export function ProductManager({ initialProducts, categories, actorRole, dictionary, locale }: { initialProducts: Product[]; categories: Category[]; actorRole: Role; dictionary: Dictionary; locale: string }) {
  const t = dictionary;
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function reload() {
    const response = await fetch("/api/admin/products");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? t.dashboard.noProducts);
    setProducts(data.products);
  }
  function edit(product: Product) {
    setEditing(product.id);
    setForm({ name: product.name, description: product.description, price: String(product.price), deliveryDays: String(product.deliveryDays), categoryId: product.categoryId, visible: product.visible, mostOrdered: product.mostOrdered, images: product.images.map((image, position) => ({ ...image, position })) });
    setMessage(""); setError("");
    document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth" });
  }
  function reset() { setForm({ ...blank, categoryId: categories[0]?.id ?? "" }); setEditing(""); }
  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    setBusy(true); setError("");
    try {
      const images = [...form.images];
      for (const file of files) {
        if (images.length >= 8) throw new Error("You can add up to 8 images.");
        const data = new FormData(); data.set("file", file);
        const response = await fetch("/api/admin/products/upload", { method: "POST", body: data });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Image upload failed.");
        images.push({ ...result.image, position: images.length });
      }
      setForm((current) => ({ ...current, images }));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Image upload failed."); }
    finally { setBusy(false); }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const payload = { ...form, price: Number(form.price), deliveryDays: Number(form.deliveryDays), images: form.images.map((image, position) => ({ ...image, position })) };
    try {
      const response = await fetch(editing ? "/api/admin/products/" + editing : "/api/admin/products", { method: editing ? "PUT" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? t.dashboard.savingProduct);
      await reload(); reset(); setMessage(editing ? t.dashboard.productUpdated : t.dashboard.productCreated);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save product."); }
    finally { setBusy(false); }
  }
  async function remove(product: Product) {
    if (!window.confirm(t.dashboard.confirmDeleteProduct.replace("{name}", product.name))) return;
    const response = await fetch("/api/admin/products/" + product.id, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? t.dashboard.productDeleted); else { await reload(); setMessage(t.dashboard.productMovedToDeleted); }
  }
  async function restore(product: Product) {
    const response = await fetch("/api/admin/products/" + product.id, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ restore: true }) });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? t.dashboard.productRestored); else { await reload(); setMessage(t.dashboard.productRestored); }
  }
  async function undoSellerAction(product: Product) {
    if (!window.confirm(t.dashboard.confirmUndoSellerChange.replace("{name}", product.name))) return;
    const response = await fetch("/api/admin/products/" + product.id + "/reverse-latest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ confirm: true }) });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? t.dashboard.sellerChangeReversed); else { await reload(); setMessage(t.dashboard.sellerChangeReversed); }
  }

  const activeCount = products.filter((p) => !p.deletedAt).length;

  return (
    <>
      <PageHeading
        title={t.dashboard.productsTitle}
        description={t.dashboard.productsDescription}
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
            {activeCount} {t.dashboard.activeProducts}
          </span>
        }
      />
      <div className="grid gap-7 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,.8fr)]">
        <section className="space-y-3" aria-label={t.dashboard.productsTitle}>
          {products.map((product) => (
            <article
              key={product.id}
              className={cn(
                "rounded-2xl border bg-surface p-4 transition-all duration-300",
                "hover:border-primary/30 hover:shadow-md",
                product.deletedAt
                  ? "border-dashed border-border/50 opacity-65"
                  : "border-border/25"
              )}
            >
              <div className="flex gap-4">
                {product.images[0] && (
                  <Image
                    src={product.images[0].secureUrl}
                    alt=""
                    width={80}
                    height={80}
                    unoptimized
                    className="size-20 rounded-xl object-cover flex-shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-semibold text-ink">{product.name}</h2>
                    {product.deletedAt ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-error/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-error">
                        {t.common.deleted}
                      </span>
                    ) : (
                      <>
                        <span className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                          product.visible
                            ? "bg-success/10 text-success"
                            : "bg-muted/10 text-muted"
                        )}>
                          {product.visible ? t.common.visible : t.common.hidden}
                        </span>
                        {product.mostOrdered && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-gold/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gold">
                            {t.dashboard.mostOrdered}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {product.category?.name ?? t.common.category} · {Number(product.price).toFixed(2)} {t.dashboard.currency || ""} · {product.deliveryDays} {product.deliveryDays === 1 ? t.common.day : t.common.days}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">{product.description}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border/15 pt-3">
                {product.deletedAt ? (
                  actorRole === "ADMIN" || actorRole === "SUPERADMIN" ? (
                    <button
                      onClick={() => void restore(product)}
                      className="rounded-xl border border-border/25 bg-transparent px-4 py-2 text-sm font-medium text-muted transition-all hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                    >
                      {t.common.restore}
                    </button>
                  ) : (
                    <span className="px-2 py-2 text-xs text-muted">
                      {t.common.deleted} · {t.dashboard.teamMember} {t.common.can} {t.common.restore.toLowerCase()}
                    </span>
                  )
                ) : (
                  <>
                    <button
                      onClick={() => edit(product)}
                      className="rounded-xl border border-border/25 bg-transparent px-4 py-2 text-sm font-medium text-muted transition-all hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                    >
                      {t.common.edit}
                    </button>
                    <button
                      onClick={() => void remove(product)}
                      className="rounded-xl border border-error/30 bg-transparent px-4 py-2 text-sm font-medium text-error transition-all hover:bg-error/5 hover:border-error"
                    >
                      {t.dashboard.softDelete}
                    </button>
                  </>
                )}
                {(actorRole === "ADMIN" || actorRole === "SUPERADMIN") && !product.deletedAt && (
                  <button
                    onClick={() => void undoSellerAction(product)}
                    className="rounded-xl border border-border/25 bg-transparent px-4 py-2 text-sm font-medium text-muted transition-all hover:bg-primary/5 hover:text-primary hover:border-primary/30"
                  >
                    {t.dashboard.undoLatestSellerChange}
                  </button>
                )}
              </div>
            </article>
          ))}
          {!products.length && (
            <Empty text={t.dashboard.noProducts} />
          )}
        </section>
        <section id="product-form" className="h-fit rounded-2xl border border-border/25 bg-surface p-5 sm:p-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-primary">{t.dashboard.catalogManagement}</p>
              <h2 className="mt-1 text-xl font-bold text-ink">{editing ? t.dashboard.editProduct : t.dashboard.addProduct}</h2>
            </div>
            {editing && (
              <button
                onClick={reset}
                className="text-sm text-primary hover:underline"
              >
                {t.common.cancel}
              </button>
            )}
          </div>
          <form onSubmit={save} className="mt-5 space-y-4">
            <Field label={t.dashboard.serviceName}>
              <input
                required
                minLength={3}
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="input-default"
              />
            </Field>
            <Field label={t.dashboard.description}>
              <textarea
                required
                minLength={10}
                rows={4}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                className="input-default min-h-[100px] resize-y"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.dashboard.price}>
                <input
                  required
                  min="0.01"
                  step="0.01"
                  type="number"
                  value={form.price}
                  onChange={(event) => setForm({ ...form, price: event.target.value })}
                  className="input-default"
                />
              </Field>
              <Field label={t.dashboard.deliveryDays}>
                <input
                  required
                  min="1"
                  max="365"
                  type="number"
                  value={form.deliveryDays}
                  onChange={(event) => setForm({ ...form, deliveryDays: event.target.value })}
                  className="input-default"
                />
              </Field>
            </div>
            <Field label={t.dashboard.category}>
              <select
                required
                value={form.categoryId}
                onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
                className="input-default"
              >
                <option value="">{t.dashboard.selectCategory}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">{t.dashboard.productImages}</span>
                <label className="cursor-pointer rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20">
                  {t.dashboard.uploadImages}
                  <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => void upload(event)} />
                </label>
              </div>
              <p className="mt-1 text-xs text-muted">JPG, PNG, WebP, or AVIF · up to 5 MB each · max 8</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {form.images.map((image, index) => (
                  <div key={image.publicId} className="relative">
                    <Image
                      src={image.secureUrl}
                      alt="Uploaded product image"
                      width={64}
                      height={64}
                      unoptimized
                      className="size-16 rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={() => setForm((current) => ({
                        ...current,
                        images: current.images.filter((_, i) => i !== index).map((item, position) => ({ ...item, position }))
                      }))}
                      className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-error text-xs text-white hover:bg-error-hover transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.visible}
                onChange={(event) => setForm({ ...form, visible: event.target.checked })}
                className="size-4 rounded border-border/40 text-primary focus:ring-primary"
              />
              {t.dashboard.visibleInStorefront}
            </label>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={form.mostOrdered}
                onChange={(event) => setForm({ ...form, mostOrdered: event.target.checked })}
                className="size-4 rounded border-border/40 text-primary focus:ring-primary"
              />
              {t.dashboard.markAsMostOrdered}
            </label>
            {error && <Notice kind="error">{error}</Notice>}
            {message && <Notice>{message}</Notice>}
            <button
              disabled={busy || !categories.length}
              className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {busy ? t.dashboard.savingProduct : editing ? t.dashboard.saveProduct : t.dashboard.createProduct}
            </button>
            {!categories.length && (
              <p className="text-xs text-gold">{t.dashboard.askAdminForCategory}</p>
            )}
          </form>
        </section>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-ink">
      {label}
      <span className="mt-1.5 block">
        {children}
      </span>
    </label>
  );
}

function Notice({ children, kind = "success" }: { children: React.ReactNode; kind?: "success" | "error" }) {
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

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border/40 bg-surface p-8 text-center text-sm text-muted">
      {text}
    </div>
  );
}
`;
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\product-manager.tsx", content, "utf8");
console.log("Done");
