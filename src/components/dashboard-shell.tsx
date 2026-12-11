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
  { href: "/dashboard", key: "overview", min: "SELLER", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg> },
  { href: "/dashboard/orders", key: "orders", min: "SELLER", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 3h12a2 2 0 0 1 2 2v16H4V5a2 2 0 0 1 2-2Z" /><path d="M8 8h8M8 12h8M8 16h5" /></svg> },
  { href: "/dashboard/products", key: "products", min: "SELLER", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z" /><path d="m3.5 7.7 8.5 4.5 8.5-4.5M12 12.2V21" /></svg> },
  { href: "/dashboard/insights", key: "insights", min: "SELLER", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></svg> },
  { href: "/dashboard/categories", key: "categories", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="5" rx="2" /><rect x="13" y="10" width="8" height="11" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /></svg> },
  { href: "/dashboard/coupons", key: "coupons", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Z" /><path d="m9 15 6-6M9 9h.01M15 15h.01" /></svg> },
  { href: "/dashboard/users", key: "users", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="9" cy="8" r="3.5" /><path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3a4.5 4.5 0 0 1 4.5 4.5V20M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.4a4.5 4.5 0 0 1 3 4.1V20" /></svg> },
  { href: "/dashboard/settings", key: "settings", min: "SELLER", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a7 7 0 0 1-1.3.7l-.3 1.8h-2.8l-.3-1.8a7 7 0 0 1-1.3-.7l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.5l-1.4-1.1 1.4-2.4 1.7.7a7 7 0 0 1 1.3-.7l.3-1.8h2.8l.3 1.8a7 7 0 0 1 1.3.7l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.5Z" /></svg> },
  { href: "/dashboard/service-status", key: "serviceStatus", min: "ADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg> },
  { href: "/dashboard/logs", key: "logs", min: "SUPERADMIN", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M8 4H6a2 2 0 0 0-2 2v14h16V6a2 2 0 0 0-2-2h-2" /><rect x="8" y="2" width="8" height="4" rx="1.5" /><path d="m8 13 2.2 2.2L16 9.5" /></svg> },
] as const;
const rank: Record<Role, number> = { CLIENT: 0, SELLER: 1, ADMIN: 2, SUPERADMIN: 3 };

export function DashboardShell({ children, role, name, storeName, dictionary, locale }: {
  children: React.ReactNode; role: Role; name: string | null; storeName: string; dictionary: Dictionary; locale: Locale;
}) {
  const [message, setMessage] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const allowedNav = nav.filter((item) => rank[role] >= rank[item.min]);
  const activeNav = allowedNav.find((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/")));

  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (response.ok) router.push("/login");
    else setMessage(dictionary.dashboard.signOutError);
  }

  return (
    <div className="dashboard-shell min-h-screen lg:flex">
      <aside className="dashboard-sidebar z-[var(--z-sticky)] w-full lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[264px] lg:shrink-0 lg:flex-col">
        <div className="dashboard-brand-row">
          <Link href="/dashboard" className="dashboard-brand" aria-label={storeName}>
            <span className="dashboard-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7.5h16v12H4z" /><path d="M8 7.5V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2.5M4 12h16M10 12v2h4v-2" /></svg></span>
            <span className="dashboard-brand-copy"><strong>{storeName}</strong><small>Commerce workspace</small></span>
          </Link>
          <LanguageSwitcher locale={locale} />
        </div>
        <div className="dashboard-workspace-card">
          <span className="dashboard-workspace-avatar">{storeName.trim().slice(0, 1).toUpperCase() || "S"}</span>
          <span className="dashboard-workspace-copy"><strong>{storeName}</strong><small>{role.toLowerCase()}</small></span>
          <span className="dashboard-workspace-status" aria-label="Workspace active" />
        </div>
        <nav className="dashboard-nav" aria-label="Dashboard navigation">
          <p className="dashboard-nav-caption">{dictionary.dashboard.overview}</p>
          {allowedNav.map((item) => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("dashboard-nav-link", active && "is-active")}>
              <span className="dashboard-nav-icon" aria-hidden="true">{item.icon}</span><span className="dashboard-nav-label">{dictionary.dashboard[item.key]}</span>{active && <span className="dashboard-nav-indicator" aria-hidden="true" />}
            </Link>;
          })}
        </nav>
        <div className="dashboard-sidebar-bottom">
          <Link href="/" className="dashboard-sidebar-store-link">
            <span className="dashboard-store-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m3 10 9-7 9 7M5.5 9v11h13V9M9.5 20v-6h5v6" /></svg></span><span>{dictionary.common.home}</span>
            <svg className="dashboard-external-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></svg>
          </Link>
          <div className="dashboard-user-card">
            <span className="dashboard-user-avatar">{(name || dictionary.dashboard.teamMember).trim().slice(0, 1).toUpperCase()}</span>
            <span className="dashboard-user-copy"><strong>{name || dictionary.dashboard.teamMember}</strong><small>{role.toLowerCase()}</small></span>
            <button onClick={() => void signOut()} className="dashboard-signout" aria-label={dictionary.dashboard.signOut} title={dictionary.dashboard.signOut}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></svg>
            </button>
          </div>
        </div>
      </aside>

      <main className="dashboard-main min-w-0 flex-1">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-inner">
            <div className="dashboard-breadcrumbs" aria-label="Current section"><span className="dashboard-breadcrumb-root">{storeName}</span><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg><span className="dashboard-breadcrumb-current">{activeNav ? dictionary.dashboard[activeNav.key] : dictionary.dashboard.overview}</span></div>
            <div className="dashboard-topbar-actions"><span className="dashboard-live-status"><i />Workspace active</span><ThemeToggle /></div>
          </div>
          <nav className="dashboard-mobile-nav" aria-label="Dashboard navigation">
            {allowedNav.map((item) => {
              const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
              return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("dashboard-mobile-link", active && "is-active")}><span aria-hidden="true">{item.icon}</span>{dictionary.dashboard[item.key]}</Link>;
            })}
          </nav>
        </header>
        <div className="dashboard-content mx-auto w-full max-w-[1480px] px-4 py-7 sm:px-7 sm:py-9 xl:px-10">
          {message && <div role="alert" className="dashboard-alert mb-5">{message}</div>}
          {children}
        </div>
      </main>
    </div>
  );
}

export function PageHeading({ eyebrow = "Dashboard", title, description, action }: {
  eyebrow?: string; title: string; description: string; action?: React.ReactNode;
}) {
  return <div className="dashboard-page-heading"><div className="dashboard-heading-copy"><p className="dashboard-heading-eyebrow"><span />{eyebrow}</p><h1>{title}</h1><p className="dashboard-heading-description">{description}</p></div>{action && <div className="dashboard-heading-action">{action}</div>}</div>;
}
