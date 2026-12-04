import Link from "next/link";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/dashboard-shell";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.SELLER)) redirect("/");
  const [products, orders, pendingOrders] = await Promise.all([
    prisma.product.count({ where: { deletedAt: null } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "NOT_CONFIRMED" } }),
  ]);
  const cards = [
    { label: "Products", value: products, href: "/dashboard/products", note: "Catalog management" },
    { label: "All orders", value: orders, href: "/dashboard", note: `${pendingOrders} need confirmation` },
    ...(hasRole(user, Role.ADMIN) ? [{ label: "Store settings", value: "↗", href: "/dashboard/settings", note: "Brand and currency" }] : []),
  ];
  return <><PageHeading title={`Good to see you${user.name ? `, ${user.name.split(" ")[0]}` : ""}`} description="Manage services and keep an eye on your store." />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cards.map((card) => <Link key={card.label} href={card.href} className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-6 transition hover:-translate-y-0.5 hover:shadow-lg"><p className="text-sm font-medium text-[var(--color-muted)]">{card.label}</p><p className="mt-3 text-4xl font-bold text-[var(--color-ink)]">{card.value}</p><p className="mt-3 text-xs text-[var(--color-muted)]">{card.note}</p></Link>)}</div>
    <section className="mt-8 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-6"><h2 className="font-semibold text-[var(--color-ink)]">Phase 2 workspace</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-muted)]">Products, categories, coupons, team roles, and live store styling are managed here. Order operations will be added in the next phases.</p></section>
  </>;
}
