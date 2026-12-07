"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { Role } from "@prisma/client";
import type { Dictionary, Locale } from "@/i18n/config";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/design-system";

const nav = [
  { href: "/dashboard", key: "overview", min: "SELLER", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg> },
  { href: "/dashboard/orders", key: "orders", min: "SELLER", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> },
  { href: "/dashboard/products", key: "products", min: "SELLER", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg> },
  { href: "/dashboard/categories", key: "categories", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 4a2 2 0 012-2h16a2 2 0 012 2v11a2 2 0 01-2 2h-6a2 2 0 00-2 2v3H5a2 2 0 01-2-2V8a2 2 0 00-2-2V4z" /></svg> },
  { href: "/dashboard/coupons", key: "coupons", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 13.5V15m0 1.5a9 9 0 100-18m0 1.5v-1.5m0 1.5H9m3 0h3m-3 0l-.873 5.006A12.062 12.062 0 0112 9c2.392 0 4.6.872 6.24 2.342L15 15" /></svg> },
  { href: "/dashboard/users", key: "users", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></svg> },
  { href: "/dashboard/settings", key: "settings", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" /></svg> },
  { href: "/dashboard/logs", key: "logs", min: "SUPERADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> },
] as const;
const rank: Record<Role, number> = { CLIENT: 0, SELLER: 1, ADMIN: 2, SUPERADMIN: 3 };

export function DashboardShell({
  children,
  role,
  name,
  storeName,
  dictionary,
  locale,
}: {
  children: React.ReactNode;
  role: Role;
  name: string | null;
  storeName: string;
  dictionary: Dictionary;
  locale: Locale;
}) {
  const [message, setMessage] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (response.ok) router.push("/login");
    else setMessage(dictionary.dashboard.signOutError);
  }

  const allowedNav = nav.filter((item) => rank[role] >= rank[item.min]);
  const activeNavItem = allowedNav.find((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/")));

  return (
    <div className="dashboard-shell min-h-screen bg-background lg:flex">
      {/* Sidebar */}
      <aside className={cn(
        "dashboard-sidebar z-[var(--z-sticky)] w-full border-b border-white/10 bg-dark text-white",
        "lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-5 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-3" aria-label={storeName}>
            <div className="inline-flex items-center justify-center size-9 rounded-xl bg-primary text-white">
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-lg font-bold tracking-tight truncate">{storeName}</span>
              <span className="text-[0.625rem] font-bold uppercase tracking-wider text-white/70 bg-white/10 px-2 py-0.5 rounded-full w-fit">
                {role.toLowerCase()}
              </span>
            </div>
          </Link>
          <LanguageSwitcher locale={locale} />
        </div>

        {/* Navigation */}
        <nav className="dashboard-nav flex gap-1 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:space-y-1 lg:overflow-y-auto lg:px-3 lg:py-5" aria-label="Dashboard navigation">
          {allowedNav.map((item) => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
            return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "dashboard-nav-link flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                active
                  ? "bg-white/12 text-white ring-1 ring-inset ring-white/10"
                  : "text-white/70 hover:bg-white/8 hover:text-white",
                "transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark"
              )}
            >
              <span className={cn(
                "inline-flex size-5 shrink-0 items-center justify-center transition-colors",
                active ? "text-emerald-200" : "text-white/55"
              )}>
                {item.icon}
              </span>
              <span className="truncate">{dictionary.dashboard[item.key]}</span>
            </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm font-semibold text-white/90">{name || dictionary.dashboard.teamMember}</p>
          <button
            onClick={signOut}
            className={cn(
              "mt-2 w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium",
              "text-white/65 hover:text-white hover:bg-white/10",
              "transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-dark"
            )}
          >
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {dictionary.dashboard.signOut}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main min-w-0 flex-1">
        <div className="dashboard-content mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <div className="dashboard-topbar mb-7 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="dashboard-topbar-label">{activeNavItem ? dictionary.dashboard[activeNavItem.key] : dictionary.dashboard.overview}</p>
              <p className="mt-1 truncate text-sm font-semibold text-ink">{storeName}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link href="/" className="dashboard-store-link inline-flex items-center gap-2 rounded-xl border border-border/50 px-3 py-2 text-sm font-medium text-muted hover:border-primary/30 hover:text-ink">
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5v10h13v-10M9.5 19.5v-6h5v6"/></svg>
                <span>{dictionary.common.home}</span>
              </Link>
              <ThemeToggle />
            </div>
          </div>
          {message && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-error/10 border border-error/20 p-4 flex items-start gap-3 animate-in slide-in-from-top-2 fade-in duration-300"
            >
              <svg className="size-5 flex-shrink-0 mt-0.5 text-error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <p className="text-sm text-error">{message}</p>
            </div>
          )}
          {children}
          <div className="mt-10 lg:hidden">
            <button
              onClick={signOut}
              className="w-full rounded-lg px-4 py-2.5 text-sm font-medium text-muted hover:text-ink hover:bg-primary/5 transition-colors"
            >
              {dictionary.dashboard.signOut}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export function PageHeading({
  eyebrow = "Dashboard",
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="dashboard-page-heading mb-8 flex flex-col gap-4 border-b border-border/35 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{description}</p>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
