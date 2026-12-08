"use client";

import { FormEvent, useState } from "react";
import type { Role } from "@prisma/client";
import Image from "next/image";
import { PageHeading } from "@/components/dashboard-shell";

type Image = { publicId: string; secureUrl: string; position: number };
type Product = { id: string; name: string; description: string; price: string | number; deliveryDays: number; visible: boolean; mostOrdered: boolean; deletedAt: string | null; categoryId: string; category?: { name: string }; images: Image[] };
type Category = { id: string; name: string };
const blank = { name: "", description: "", price: "", deliveryDays: "3", categoryId: "", visible: false, mostOrdered: false, images: [] as Image[] };

export function ProductManager({ initialProducts, categories, actorRole }: { initialProducts: Product[]; categories: Category[]; actorRole: Role }) {
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function reload() {
    const response = await fetch("/api/admin/products");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Could not refresh the products.");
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
      const response = await fetch(editing ? `/api/admin/products/${editing}` : "/api/admin/products", { method: editing ? "PUT" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save product.");
      await reload(); reset(); setMessage(editing ? "Product updated." : "Product created.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save product."); }
    finally { setBusy(false); }
  }
  async function remove(product: Product) {
    if (!window.confirm(`Move “${product.name}” to the deleted products list?`)) return;
    const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? "Could not delete product."); else { await reload(); setMessage("Product moved to deleted items."); }
  }
  async function restore(product: Product) {
    const response = await fetch(`/api/admin/products/${product.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ restore: true }) });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? "Could not restore product."); else { await reload(); setMessage("Product restored."); }
  }
  async function undoSellerAction(product: Product) {
    if (!window.confirm(`Undo the most recent seller change to “${product.name}”? This restores the previous product values.`)) return;
    const response = await fetch(`/api/admin/products/${product.id}/reverse-latest`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ confirm: true }) });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? "Could not reverse the seller change."); else { await reload(); setMessage("The most recent seller change was reversed."); }
  }

  return <>
    <PageHeading title="Products" description="Edit every service, control visibility, upload images, and restore soft-deleted items." action={<span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">{products.filter((product) => !product.deletedAt).length} active</span>} />
    <div className="grid gap-7 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,.8fr)]">
      <section className="space-y-3">{products.map((product) => <article key={product.id} className={`rounded-2xl border bg-[var(--surface)] p-4 ${product.deletedAt ? "border-dashed border-[var(--color-border)]/50 opacity-65" : "border-[var(--color-border)]/25"}`}>
        <div className="flex gap-4">{product.images[0] && <Image src={product.images[0].secureUrl} alt="" width={80} height={80} unoptimized className="size-20 rounded-xl object-cover" />}<div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-semibold text-[var(--color-ink)]">{product.name}</h2>{product.deletedAt ? <Badge>Deleted</Badge> : <Badge>{product.visible ? "Visible" : "Hidden"}</Badge>}{product.mostOrdered && <Badge>Most ordered</Badge>}</div><p className="mt-1 text-sm text-[var(--color-muted)]">{product.category?.name ?? "Category"} · ${Number(product.price).toFixed(2)} · {product.deliveryDays} day{product.deliveryDays === 1 ? "" : "s"}</p><p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--color-muted)]">{product.description}</p></div></div>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--color-border)]/15 pt-3">{product.deletedAt ? actorRole === "ADMIN" || actorRole === "SUPERADMIN" ? <button onClick={() => void restore(product)} className="action-button">Restore</button> : <span className="px-2 py-2 text-xs text-[var(--color-muted)]">Deleted · an admin can restore</span> : <><button onClick={() => edit(product)} className="action-button">Edit</button><button onClick={() => void remove(product)} className="action-button action-danger">Soft delete</button></>}{actorRole === "ADMIN" || actorRole === "SUPERADMIN" ? <button onClick={() => void undoSellerAction(product)} className="action-button">Undo latest seller change</button> : null}</div>
      </article>)}{!products.length && <Empty text="There are no products yet. Add your first service with the form."/>}</section>
      <section id="product-form" className="h-fit rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[var(--color-primary)]">Catalog</p><h2 className="mt-1 text-xl font-bold text-[var(--color-ink)]">{editing ? "Edit product" : "Add a product"}</h2></div>{editing && <button onClick={reset} className="text-sm text-[var(--color-primary)]">Cancel</button>}</div>
        <form onSubmit={save} className="mt-5 space-y-4">
          <Field label="Service name"><input required minLength={3} maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })}/></Field>
          <Field label="Description"><textarea required minLength={10} rows={4} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })}/></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Price"><input required min="0.01" step="0.01" type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })}/></Field><Field label="Delivery days"><input required min="1" max="365" type="number" value={form.deliveryDays} onChange={(event) => setForm({ ...form, deliveryDays: event.target.value })}/></Field></div>
          <Field label="Category"><select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field>
          <div><div className="flex items-center justify-between"><span className="text-sm font-semibold text-[var(--color-ink)]">Product images</span><label className="cursor-pointer text-xs font-semibold text-[var(--color-primary)]">Upload images<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => void upload(event)} /></label></div><p className="mt-1 text-xs text-[var(--color-muted)]">JPG, PNG, WebP, or AVIF · up to 5 MB each · max 8</p><div className="mt-3 flex flex-wrap gap-2">{form.images.map((image, index) => <div key={image.publicId} className="relative"><Image src={image.secureUrl} alt="Uploaded product image" width={64} height={64} unoptimized className="size-16 rounded-lg object-cover"/><button type="button" aria-label="Remove image" onClick={() => setForm((current) => ({ ...current, images: current.images.filter((_, i) => i !== index).map((item, position) => ({ ...item, position })) }))} className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-red-600 text-xs text-white">×</button></div>)}</div></div>
          <label className="flex items-center gap-2 text-sm text-[var(--color-ink)]"><input type="checkbox" checked={form.visible} onChange={(event) => setForm({ ...form, visible: event.target.checked })}/> Visible in storefront</label>
          <label className="flex items-center gap-2 text-sm text-[var(--color-ink)]"><input type="checkbox" checked={form.mostOrdered} onChange={(event) => setForm({ ...form, mostOrdered: event.target.checked })}/> Mark as most ordered</label>
          {error && <Notice kind="error">{error}</Notice>}{message && <Notice>{message}</Notice>}
          <button disabled={busy || !categories.length} className="w-full rounded-xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-60">{busy ? "Saving…" : editing ? "Save product" : "Create product"}</button>
          {!categories.length && <p className="text-xs text-amber-700">Ask an administrator to create a category first.</p>}
        </form>
      </section>
    </div>
  </>;
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="block text-sm font-semibold text-[var(--color-ink)]">{label}<span className="mt-1.5 block [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-[var(--color-border)]/50 [&_input]:bg-transparent [&_input]:px-3 [&_input]:py-2.5 [&_input]:font-normal [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-[var(--color-border)]/50 [&_textarea]:bg-transparent [&_textarea]:px-3 [&_textarea]:py-2.5 [&_textarea]:font-normal [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-[var(--color-border)]/50 [&_select]:bg-[var(--surface)] [&_select]:px-3 [&_select]:py-2.5 [&_select]:font-normal">{children}</span></label>; }
export function Notice({ children, kind = "success" }: { children: React.ReactNode; kind?: "success" | "error" }) { return <p role={kind === "error" ? "alert" : "status"} className={`rounded-lg px-3 py-2 text-sm ${kind === "error" ? "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"}`}>{children}</p>; }
export function Empty({ text }: { text: string }) { return <div className="rounded-2xl border border-dashed border-[var(--color-border)]/40 bg-[var(--surface)] p-8 text-center text-sm text-[var(--color-muted)]">{text}</div>; }
function Badge({ children }: { children: React.ReactNode }) { return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-200">{children}</span>; }
