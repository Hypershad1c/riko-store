const fs = require("fs");
const content = `"use client";

import { useState } from "react";
import type { Role } from "@prisma/client";
import { PageHeading } from "@/components/dashboard-shell";
import { cn } from "@/lib/design-system";
import type { Dictionary } from "@/i18n/config";

type User = { id: string; email: string; name: string | null; role: Role; status: string; createdAt: string };
const allRoles = ["CLIENT", "SELLER", "ADMIN", "SUPERADMIN"];

export function UserManager({ initial, actorRole, dictionary, locale }: { initial: User[]; actorRole: Role; dictionary: Dictionary; locale: string }) {
  const t = dictionary;
  const [users, setUsers] = useState(initial);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");

  function allowed(current) {
    return actorRole === "SUPERADMIN" ? allRoles : ["CLIENT", "SELLER"].includes(current) ? ["CLIENT", "SELLER"] : [current];
  }

  async function change(user, role) {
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

  return (
    <>
      <PageHeading title={t.dashboard.usersTitle} description={t.dashboard.usersDescription} />
      {error && <div className="mb-4"><Notice kind="error">{error}</Notice></div>}
      {message && <div className="mb-4"><Notice>{message}</Notice></div>}
      <div className="overflow-x-auto rounded-2xl border border-border/25 bg-surface">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-surface-elevated text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-4">{t.dashboard.userName}</th>
              <th className="px-5 py-4">{t.dashboard.userStatus}</th>
              <th className="px-5 py-4">{t.dashboard.signedUp}</th>
              <th className="px-5 py-4">{t.dashboard.userRole}</th>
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
                    onChange={(event) => void change(user, event.target.value)}
                    className="input-default w-auto"
                  >
                    {allowed(user.role).map((role) => <option key={role} value={role}>{role}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!users.length && <Empty text={t.dashboard.noUsers} />}
      </div>
    </>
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
fs.writeFileSync("C:\\Users\\Shadic\\e-commerce-website\\src\\components\\dashboard\\user-manager.tsx", content, "utf8");
console.log("Done");
