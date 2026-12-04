"use client";

import { useState } from "react";
import type { Role } from "@prisma/client";
import { PageHeading } from "@/components/dashboard-shell";
import { Empty, Notice } from "@/components/dashboard/product-manager";

type User = { id: string; email: string; name: string | null; role: Role; status: string; createdAt: string };
const allRoles: Role[] = ["CLIENT", "SELLER", "ADMIN", "SUPERADMIN"];
export function UserManager({ initial, actorRole }: { initial: User[]; actorRole: Role }) {
  const [users, setUsers] = useState(initial); const [error, setError] = useState(""); const [message, setMessage] = useState(""); const [busy, setBusy] = useState("");
  function allowed(current: Role) { return actorRole === "SUPERADMIN" ? allRoles : ["CLIENT", "SELLER"].includes(current) ? ["CLIENT", "SELLER"] as Role[] : [current]; }
  async function change(user: User, role: Role) {
    if (role === user.role) return; setBusy(user.id); setError(""); setMessage("");
    try { const response = await fetch(`/api/admin/users/${user.id}/role`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ role }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setUsers((current) => current.map((item) => item.id === user.id ? { ...item, role: data.user.role } : item)); setMessage(`Updated ${user.email} to ${role}.`); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Role update failed."); }
    finally { setBusy(""); }
  }
  return <><PageHeading title="Users" description="Review account status and signup dates. Role changes are restricted on the server for every request."/>{error && <div className="mb-4"><Notice kind="error">{error}</Notice></div>}{message && <div className="mb-4"><Notice>{message}</Notice></div>}<div className="overflow-x-auto rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)]"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-[var(--color-muted)] dark:bg-slate-900"><tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Signed up</th><th className="px-5 py-4">Role</th></tr></thead><tbody className="divide-y divide-[var(--color-border)]/15">{users.map((user) => <tr key={user.id}><td className="px-5 py-4"><p className="font-semibold text-[var(--color-ink)]">{user.name || "Unnamed user"}</p><p className="mt-1 text-xs text-[var(--color-muted)]">{user.email}</p></td><td className="px-5 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium dark:bg-slate-800">{user.status.toLowerCase()}</span></td><td className="px-5 py-4 text-[var(--color-muted)]">{new Date(user.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><select aria-label={`Role for ${user.email}`} disabled={busy === user.id || allowed(user.role).length === 1} value={user.role} onChange={(event) => void change(user, event.target.value as Role)} className="rounded-lg border border-[var(--color-border)]/40 bg-transparent px-3 py-2">{allowed(user.role).map((role) => <option key={role} value={role}>{role}</option>)}</select></td></tr>)}</tbody></table>{!users.length && <Empty text="No accounts found."/>}</div></>;
}
