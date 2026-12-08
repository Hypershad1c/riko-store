const fs = require("fs");
const content = `"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeading } from "@/components/dashboard-shell";
import { cn } from "@/lib/design-system";
import type { Dictionary } from "@/i18n/config";

type Log = { id: string; userId: string | null; role: string | null; action: string; entityType: string; entityId: string | null; before: unknown; after: unknown; ipAddress: string; userAgent: string; createdAt: string; user: { email: string; name: string | null } | null };
type User = { id: string; email: string; name: string | null };
const reversible = ["product.create", "product.update", "product.delete", "product.image.upload"];

export function AuditLogViewer({ logs, users, reversedIds, filters, dictionary, locale }: { logs: Log[]; users: User[]; reversedIds: string[]; filters: { userId: string; action: string; from: string; to: string }; dictionary: Dictionary; locale: string }) {
  const t = dictionary;
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function reverse(log) {
    const confirmation = window.confirm(t.dashboard.confirmReverse.replace("{action}", log.action).replace("{date}", new Date(log.createdAt).toLocaleString()));
    if (!confirmation) return;
    setBusy(log.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/logs/" + log.id + "/reverse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirm: true })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? t.dashboard.reversing);
      setMessage(t.dashboard.actionReversed.replace("{action}", log.action));
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.dashboard.reversing);
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <PageHeading eyebrow={t.dashboard.superadminOnly} title={t.dashboard.logsTitle} description={t.dashboard.logsDescription} />
      <form className="mb-5 grid gap-3 rounded-2xl border border-border/25 bg-surface p-4 sm:grid-cols-2 xl:grid-cols-5" method="get">
        <label className="text-xs font-semibold text-muted">
          {t.dashboard.filterByUser}
          <select name="userId" defaultValue={filters.userId} className="mt-1 block w-full input-default">
            <option value="">{t.dashboard.allUsers}</option>
            {users.map((user) => <option key={user.id} value={user.id}>{user.name ? user.name + " · " : ""}{user.email}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-muted">
          {t.dashboard.filterByAction}
          <input name="action" defaultValue={filters.action} className="mt-1 block w-full input-default" placeholder="product.update" />
        </label>
        <label className="text-xs font-semibold text-muted">
          {t.dashboard.filterFrom}
          <input name="from" type="date" defaultValue={filters.from} className="mt-1 block w-full input-default" />
        </label>
        <label className="text-xs font-semibold text-muted">
          {t.dashboard.filterTo}
          <input name="to" type="date" defaultValue={filters.to} className="mt-1 block w-full input-default" />
        </label>
        <div className="flex items-end gap-2">
          <button className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30">{t.dashboard.applyFilter}</button>
          <a href="/dashboard/logs" className="rounded-lg border border-border/40 px-4 py-2 text-sm text-muted hover:text-ink hover:border-primary/30 transition-colors">{t.dashboard.clearFilter}</a>
        </div>
      </form>
      {error && <div className="mb-4"><Notice kind="error">{error}</Notice></div>}
      {message && <div className="mb-4"><Notice>{message}</Notice></div>}
      <div className="space-y-3">
        {logs.map((log) => {
          const canReverse = log.role === "SELLER" && reversible.includes(log.action) && !reversedIds.includes(log.id);
          return (
            <article key={log.id} className="rounded-2xl border border-border/25 bg-surface p-4 sm:p-5 animate-fade-in">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="rounded-md bg-primary/10 px-2 py-1 text-xs font-bold text-primary dark:bg-primary/20">{log.action}</code>
                    <span className="text-xs text-muted">{log.entityType}{log.entityId ? " · " + log.entityId : ""}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-ink">{log.user?.name || log.user?.email || t.dashboard.system} <span className="font-normal text-muted">(" + (log.role ?? t.dashboard.anonymous) + ")</span></p>
                  <p className="mt-1 text-xs text-muted">{new Date(log.createdAt).toLocaleString()} · IP {log.ipAddress}</p>
                  <p className="mt-1 max-w-3xl truncate text-xs text-muted" title={log.userAgent}>{log.userAgent}</p>
                </div>
                {canReverse ? (
                  <button disabled={busy === log.id} onClick={() => void reverse(log)} className="shrink-0 rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-xs font-semibold text-gold hover:bg-gold/20 disabled:opacity-50 transition-colors">
                    {busy === log.id ? t.dashboard.reversing : t.dashboard.reverseAction}
                  </button>
                ) : log.role === "SELLER" && reversible.includes(log.action) ? (
                  <span className="text-xs text-success">{t.dashboard.alreadyReversed}</span>
                ) : null}
              </div>
              <details className="mt-4 border-t border-border/15 pt-3">
                <summary className="cursor-pointer text-xs font-semibold text-primary">{t.dashboard.viewSnapshots}</summary>
                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  <Snapshot label={t.dashboard.before} value={log.before} />
                  <Snapshot label={t.dashboard.after} value={log.after} />
                </div>
              </details>
            </article>
          );
        })}
        {!logs.length && (
          <div className="rounded-2xl border-2 border-dashed border-border/40 bg-surface p-8 text-center text-sm text-muted">
            {t.dashboard.noLogs}
          </div>
        )}
      </div>
    </>
  );
}

function Snapshot({ label, value }) {
  return (
    <div>
      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted">{label}</p>
      <pre className="max-h-72 overflow-auto rounded-xl bg-surface-elevated p-3 text-[11px] leading-5 text-muted font-mono border border-border/25">
        {value === null ? "null" : JSON.stringify(value, null, 2)}
      </pre>
    </div>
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
`;
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\audit-log-viewer.tsx", content, "utf8");
console.log("Done");
