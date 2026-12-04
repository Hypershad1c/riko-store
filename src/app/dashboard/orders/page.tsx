import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/dashboard-shell";
import { formatMoney } from "@/lib/money";

export default async function OrdersPage() {
  const user = await currentUser(); if (!user) redirect("/login"); if (!hasRole(user, Role.SELLER)) redirect("/");
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 250, include: { buyer: { select: { name: true, email: true } }, items: true } });
  return <><PageHeading title="Orders" description="Review every customer order, update its status and mark cash as received."/><div className="overflow-x-auto rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)]"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-[var(--color-border)]/25 text-xs uppercase text-[var(--color-muted)]"><tr>{["Order", "Customer", "Services", "Total", "Status", "Payment", "Date"].map((label) => <th key={label} className="px-4 py-3 font-semibold">{label}</th>)}</tr></thead><tbody className="divide-y divide-[var(--color-border)]/15">{orders.map((order) => <tr key={order.id} className="hover:bg-[var(--background)]"><td className="px-4 py-4"><Link className="font-semibold text-[var(--color-primary)]" href={`/dashboard/orders/${order.id}`}>{order.id.slice(-9)}</Link></td><td className="px-4 py-4"><p className="font-medium">{order.buyer?.name || order.buyerName || "Customer"}</p><p className="text-xs text-[var(--color-muted)]">{order.buyer?.email || order.buyerEmail}</p></td><td className="max-w-56 px-4 py-4">{order.items.map((item) => `${item.productName} × ${item.quantity}`).join(", ")}</td><td className="px-4 py-4 font-semibold">{formatMoney(Number(order.total), order.currency)}</td><td className="px-4 py-4">{order.status.replaceAll("_", " ")}</td><td className="px-4 py-4">{order.paid ? "Paid" : "Unpaid"}</td><td className="px-4 py-4 text-xs text-[var(--color-muted)]">{order.createdAt.toLocaleDateString()}</td></tr>)}</tbody></table>{!orders.length && <p className="p-8 text-center text-sm text-[var(--color-muted)]">No orders have been placed.</p>}</div></>;
}
