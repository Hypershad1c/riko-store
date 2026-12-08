const fs = require("fs");
const content = `"use client";

import { FormEvent, useState } from "react";
import { PageHeading } from "@/components/dashboard-shell";
import { cn } from "@/lib/design-system";
import type { Dictionary } from "@/i18n/config";

type Category = { id: string; name: string; description: string | null; slug: string; deletedAt: string | null };

export function CategoryManager({ initial, dictionary, locale }: { initial: Category[]; dictionary: Dictionary; locale: string }) {
  const t = dictionary;
  const [items, setItems] = useState(initial);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editing, setEditing] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function reload() {
    const response = await fetch("/api/admin/categories");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? t.dashboard.noCategories);
    setItems(data.categories);
  }

  function edit(item) {
    setEditing(item.id);
    setName(item.name);
    setDescription(item.description ?? "");
    setError("");
    setMessage("");
  }

  function reset() {
    setEditing("");
    setName("");
    setDescription("");
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(editing ? "/api/admin/categories/" + editing : "/api/admin/categories", {
        method: editing ? "PUT" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, description: description || null })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? t.dashboard.savingCategory);
      await reload();
      reset();
      setMessage(editing ? t.dashboard.categoryUpdated : t.dashboard.categoryCreated);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.dashboard.savingCategory);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(t.dashboard.confirmDeleteCategory.replace("{name}", item.name))) return;
    const response = await fetch("/api/admin/categories/" + item.id, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? t.dashboard.categoryDeleted);
    else {
      await reload();
      setMessage(t.dashboard.categoryMovedToDeleted);
    }
  }

  async function restore(item) {
    const response = await fetch("/api/admin/categories/" + item.id, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ restore: true })
    });
    const data = await response.json();
    if (!response.ok) setError(data.error ?? t.dashboard.categoryRestored);
    else {
      await reload();
      setMessage(t.dashboard.categoryRestored);
    }
  }

  return (
    <>
      <PageHeading title={t.dashboard.categoriesTitle} description={t.dashboard.categoriesDescription} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-3">
          {items.map((item) => (
            <article key={item.id} className={"rounded-2xl border bg-surface p-5 transition-all duration-300 hover:border-primary/30 hover:shadow-md " + (item.deletedAt ? "border-dashed border-border/50 opacity-65" : "border-border/25")}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-ink">
                    {item.name}
                    {item.deletedAt && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-error/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-error">{t.common.deleted}</span>}
                  </h2>
                  <p className="mt-1 text-xs text-muted">/{item.slug}</p>
                  {item.description && <p className="mt-3 text-sm text-muted">{item.description}</p>}
                </div>
                <div className="flex gap-2">
                  {item.deletedAt ? (
                    <button onClick={() => void restore(item)} className="rounded-xl border border-border/25 bg-transparent px-4 py-2 text-sm font-medium text-muted transition-all hover:bg-primary/5 hover:text-primary hover:border-primary/30">
                      {t.common.restore}
                    </button>
                  ) : (
                    <>
                      <button onClick={() => edit(item)} className="rounded-xl border border-border/25 bg-transparent px-4 py-2 text-sm font-medium text-muted transition-all hover:bg-primary/5 hover:text-primary hover:border-primary/30">
                        {t.common.edit}
                      </button>
                      <button onClick={() => void remove(item)} className="rounded-xl border border-error/30 bg-transparent px-4 py-2 text-sm font-medium text-error transition-all hover:bg-error/5 hover:border-error">
                        {t.dashboard.softDelete}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
          {!items.length && <Empty text={t.dashboard.noCategories} />}
        </section>
        <section className="h-fit rounded-2xl border border-border/25 bg-surface p-5 animate-fade-in">
          <h2 className="text-lg font-bold text-ink">{editing ? t.dashboard.editCategory : t.dashboard.addCategory}</h2>
          <form onSubmit={save} className="mt-4 space-y-4">
            <Field label={t.dashboard.categoryName}>
              <input required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className="input-default" />
            </Field>
            <Field label={t.dashboard.categoryDescription}>
              <textarea rows={4} maxLength={500} value={description} onChange={(event) => setDescription(event.target.value)} className="input-default min-h-[100px] resize-y" />
            </Field>
            {error && <Notice kind="error">{error}</Notice>}
            {message && <Notice>{message}</Notice>}
            <button disabled={busy} className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 disabled:opacity-60 disabled:cursor-not-allowed">
              {busy ? t.dashboard.savingCategory : editing ? t.dashboard.saveCategory : t.dashboard.createCategory}
            </button>
            {editing && <button type="button" onClick={reset} className="w-full mt-2 text-sm text-muted hover:text-ink">{t.common.cancel}</button>}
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
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\category-manager.tsx", content, "utf8");
console.log("Done");
