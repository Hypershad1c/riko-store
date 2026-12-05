"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Role } from "@prisma/client";
import type { Dictionary } from "@/i18n/config";

const nav = [
  { href: "/dashboard", key: "overview", min: "SELLER" },
  { href: "/dashboard/orders", key: "orders", min: "SELLER" },
  { href: "/dashboard/products", key: "products", min: "SELLER" },
  { href: "/dashboard/categories", key: "categories", min: "ADMIN" },
  { href: "/dashboard/coupons", key: "coupons", min: "ADMIN" },
  { href: "/dashboard/users", key: "users", min: "ADMIN" },
  { href: "/dashboard/settings", key: "settings", min: "ADMIN" },
  { href: "/dashboard/logs", key: "logs", min: "SUPERADMIN" },
] as const;
const rank: Record<Role, number> = { CLIENT: 0, SELLER: 1, ADMIN: 2, SUPERADMIN: 3 };

export function DashboardShell({ children, role, name, storeName, dictionary }: { children: React.ReactNode; role: Role; name: string | null; storeName: string; dictionary: Dictionary }) {
  const [message, setMessage] = useState("");
  const router = useRouter();
  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (response.ok) router.push("/login");
    else setMessage(dictionary.dashboard.signOutError);
  }
  return <div className="min-h-screen bg-[var(--background)] lg:flex">
    <aside className="bg-[var(--color-dark)] text-white lg:flex lg:w-64 lg:flex-col">
      <div className="px-5 py-5 text-lg font-bold">{storeName} <span className="ml-2 rounded bg-white/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white/70">{role.toLowerCase()}</span></div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible">{nav.filter((item) => rank[role] >= rank[item.min]).map((item) => <Link key={item.href} href={item.href} className="shrink-0 rounded-xl px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/10 hover:text-white">{dictionary.dashboard[item.key]}</Link>)}</nav>
      <div className="hidden border-t border-white/10 p-4 lg:block"><p className="truncate text-sm font-semibold">{name || dictionary.dashboard.teamMember}</p><button onClick={signOut} className="mt-2 text-xs text-white/65 hover:text-white">{dictionary.dashboard.signOut}</button></div>
    </aside>
    <main className="min-w-0 flex-1"><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:px-10">{message && <p role="alert" className="mb-4 rounded-lg bg-red-100 p-3 text-sm text-red-800">{message}</p>}{children}<div className="mt-10 lg:hidden"><button onClick={signOut} className="text-sm text-[var(--color-muted)]">{dictionary.dashboard.signOut}</button></div></div></main>
  </div>;
}

export function PageHeading({ eyebrow = "Control center", title, description, action }: { eyebrow?: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="mb-8 flex flex-col gap-4 border-b border-[var(--color-border)]/25 pb-6 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--color-primary)]">{eyebrow}</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-ink)]">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]">{description}</p></div>{action}</div>;
}
