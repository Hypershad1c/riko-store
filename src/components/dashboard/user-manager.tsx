"use client";

import { useState } from "react";
import type { Role } from "@prisma/client";
import { PageHeading } from "@/components/dashboard-shell";
import { cn } from "@/lib/design-system";
import type { Dictionary } from "@/i18n/config";
import { canDeleteUser } from "@/lib/user-deletion-policy";

type User = { id: string; email: string; name: string | null; role: Role; status: string; createdAt: string };
const allRoles = ["CLIENT", "SELLER", "ADMIN", "SUPERADMIN"];

export function UserManager({ initial, actorId, actorRole, dictionary }: { initial: User[]; actorId: string; actorRole: Role; dictionary: Dictionary }) {
  const t = dictionary;
  const [users, setUsers] = useState(initial);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  const [pendingDelete, setPendingDelete] = useState<User | null>(null);
  const [emailConfirmation, setEmailConfirmation] = useState("");

  function allowed(current: Role) {
    return actorRole === "SUPERADMIN" ? allRoles : ["CLIENT", "SELLER"].includes(current) ? ["CLIENT", "SELLER"] : [current];
  }

  async function change(user: User, role: Role) {
    if (role === user.role) return;
    setBusy(user.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/users/" + user.id + "/role", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setUsers((current) => current.map((item) => item.id === user.id ? { ...item, role: data.user.role } : item));
      setMessage(t.dashboard.roleUpdated.replace("{email}", user.email).replace("{role}", role));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.dashboard.roleUpdated);
    } finally {
      setBusy("");
    }
  }

  async function deleteUser() {
    if (!pendingDelete || emailConfirmation.trim().toLowerCase() !== pendingDelete.email.toLowerCase()) return;
    const target = pendingDelete;
    setBusy(target.id);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/users/" + target.id, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: emailConfirmation.trim() })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? t.dashboard.noUsers);
      setUsers((current) => current.filter((user) => user.id !== target.id));
      setMessage(t.dashboard.userDeleted.replace("{email}", target.email));
      setPendingDelete(null);
      setEmailConfirmation("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.dashboard.noUsers);
    } finally {
      setBusy("");
    }
  }

  const confirmationMatches = pendingDelete !== null && emailConfirmation.trim().toLowerCase() === pendingDelete.email.toLowerCase();

  return (
    <>
      <PageHeading title={t.dashboard.usersTitle} description={t.dashboard.usersDescription} />
      {error && <div className="mb-4"><Notice kind="error">{error}</Notice></div>}
      {message && <div className="mb-4"><Notice>{message}</Notice></div>}
      <div className="overflow-x-auto rounded-2xl border border-border/25 bg-surface">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-surface-elevated text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-4">{t.dashboard.userName}</th>
              <th className="px-5 py-4">{t.dashboard.userStatus}</th>
              <th className="px-5 py-4">{t.dashboard.signedUp}</th>
              <th className="px-5 py-4">{t.dashboard.userRole}</th>
              <th className="px-5 py-4">{t.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/15">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-surface-elevated/50 transition-colors">
                <td className="px-5 py-4">
                  <p className="font-semibold text-ink">{user.name || t.common.user}</p>
                  <p className="mt-1 text-xs text-muted">{user.email}</p>
                </td>
                <td className="px-5 py-4">
                  <span className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                    user.status === "ACTIVE" ? "bg-success/10 text-success" :
                    user.status === "UNVERIFIED" ? "bg-gold/10 text-gold" :
                    "bg-error/10 text-error"
                  )}>
                    {user.status === "ACTIVE" ? t.dashboard.activeUser : user.status === "UNVERIFIED" ? t.dashboard.unverifiedUser : t.dashboard.disabledUser}
                  </span>
                </td>
                <td className="px-5 py-4 text-muted">{new Date(user.createdAt).toLocaleDateString()}</td>
                <td className="px-5 py-4">
                  <select
                    aria-label={t.dashboard.userRole + " " + user.email}
                    disabled={busy === user.id || allowed(user.role).length === 1}
                    value={user.role}
                    onChange={(event) => void change(user, event.target.value as Role)}
                    className="input-default w-auto"
                  >
                    {allowed(user.role).map((role) => <option key={role} value={role}>{role}</option>)}
                  </select>
                </td>
                <td className="px-5 py-4">
                  {canDeleteUser({ id: actorId, role: actorRole }, { id: user.id, role: user.role }) && (
                    <button
                      type="button"
                      disabled={busy === user.id}
                      onClick={() => { setPendingDelete(user); setEmailConfirmation(""); setError(""); setMessage(""); }}
                      className="rounded-xl border border-error/25 bg-error/5 px-3 py-2 text-xs font-semibold text-error transition-colors hover:bg-error/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busy === user.id ? t.accountPage.deleting : t.admin.deleteUser}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!users.length && <Empty text={t.dashboard.noUsers} />}
      </div>
      {pendingDelete && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4">
          <section role="alertdialog" aria-modal="true" aria-labelledby="delete-user-title" aria-describedby="delete-user-description" className="w-full max-w-lg rounded-2xl border border-border/30 bg-surface p-6 shadow-2xl">
            <h2 id="delete-user-title" className="text-lg font-bold text-ink">{t.admin.deleteUser}</h2>
            <p id="delete-user-description" className="mt-3 text-sm leading-6 text-muted">{t.accountPage.deleteHint}</p>
            <label className="mt-5 block text-sm font-semibold text-ink" htmlFor="delete-user-email">{t.settings.confirmDelete}</label>
            <input
              id="delete-user-email"
              autoFocus
              autoComplete="off"
              type="email"
              value={emailConfirmation}
              onChange={(event) => setEmailConfirmation(event.target.value)}
              placeholder={pendingDelete.email}
              className="input-default mt-2"
            />
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={busy === pendingDelete.id}
                onClick={() => { setPendingDelete(null); setEmailConfirmation(""); }}
                className="rounded-xl border border-border/30 px-4 py-2 text-sm font-semibold text-muted transition-colors hover:bg-surface-elevated disabled:opacity-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={!confirmationMatches || busy === pendingDelete.id}
                onClick={() => void deleteUser()}
                className="rounded-xl bg-error px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-error-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy === pendingDelete.id ? t.accountPage.deleting : t.common.delete}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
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
