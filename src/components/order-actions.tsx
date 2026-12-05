"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart, type CartItem } from "@/components/cart-provider";
import type { Dictionary } from "@/i18n/config";

export function CancelOrderButton({ orderId, dictionary }: { orderId: string; dictionary: Dictionary }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const router = useRouter();
  async function cancel() {
    if (!window.confirm(dictionary.accountPage.cancelConfirm)) return;
    setBusy(true); setError("");
    try { const response = await fetch(`/api/account/orders/${orderId}/cancel`, { method: "POST" }); const data = await response.json(); if (!response.ok) throw new Error(data.error); router.refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not cancel order."); }
    finally { setBusy(false); }
  }
  return <div><button onClick={() => void cancel()} disabled={busy} className="rounded-xl border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 disabled:opacity-50">{busy ? dictionary.accountPage.cancelling : dictionary.accountPage.cancelOrder}</button>{error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}</div>;
}

export function ReorderButton({ orderId, dictionary }: { orderId: string; dictionary: Dictionary }) {
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false); const { addItem } = useCart();
  async function reorder() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/account/orders/${orderId}/reorder`, { method: "POST" }); const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      for (const item of data.items as CartItem[]) addItem({ productId: item.productId, slug: item.slug, name: item.name, price: item.price, deliveryDays: item.deliveryDays, imageUrl: item.imageUrl }, item.quantity);
      setMessage(dictionary.accountPage.reordered + (data.unavailableCount ? " " + dictionary.accountPage.unavailable : ""));
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "Could not reorder."); }
    finally { setBusy(false); }
  }
  return <div><button onClick={() => void reorder()} disabled={busy} className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? dictionary.accountPage.adding : dictionary.accountPage.reorder}</button>{message && <p role="status" className="mt-2 text-xs text-[var(--color-muted)]">{message} <a className="text-[var(--color-primary)] underline" href="/cart">{dictionary.accountPage.viewBag}</a></p>}</div>;
}

export function OrderStatusForm({ orderId, status, paid }: { orderId: string; status: string; paid: boolean }) {
  const [nextStatus, setNextStatus] = useState(status); const [nextPaid, setNextPaid] = useState(paid); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false); const router = useRouter();
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: nextStatus, paid: nextPaid }) }); const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage(data.emailSent ? "Order updated and customer emailed." : "Order updated. Status email is not configured or could not be sent."); router.refresh();
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "Could not update order."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={save} className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5"><h2 className="font-semibold text-[var(--color-ink)]">Order controls</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">Order status<select disabled={status === "CANCELLED"} value={nextStatus} onChange={(event) => setNextStatus(event.target.value)} className="mt-2 w-full rounded-xl border border-[var(--color-border)]/40 bg-[var(--surface)] px-3 py-2.5"><option value="NOT_CONFIRMED">Not confirmed</option><option value="CONFIRMED">Confirmed</option><option value="DELIVERED">Delivered</option><option value="REFUSE_DELIVERY">Refuse delivery</option>{status === "CANCELLED" && <option value="CANCELLED">Cancelled</option>}</select></label><label className="flex items-center gap-3 text-sm font-medium"><input type="checkbox" checked={nextPaid} onChange={(event) => setNextPaid(event.target.checked)} className="size-4 accent-[var(--color-primary)]"/>Cash received (paid)</label></div><button disabled={busy} className="mt-4 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save changes"}</button>{message && <p role="status" className="mt-3 text-xs text-[var(--color-muted)]">{message}</p>}</form>;
}

export function DeliveryFileUpload({ orderId, itemId }: { orderId: string; itemId: string }) {
  const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false); const router = useRouter();
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const formData = new FormData(form); setBusy(true); setMessage("");
    try { const response = await fetch(`/api/admin/orders/${orderId}/items/${itemId}/files`, { method: "POST", body: formData }); const data = await response.json(); if (!response.ok) throw new Error(data.error); form.reset(); setMessage("Private delivery file uploaded."); router.refresh(); }
    catch (reason) { setMessage(reason instanceof Error ? reason.message : "Upload failed."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={(event) => void upload(event)} className="mt-4 flex flex-col gap-2 sm:flex-row"><input name="file" type="file" required className="min-w-0 flex-1 text-xs"/><button disabled={busy} className="rounded-lg bg-[var(--color-dark)] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy ? "Uploading…" : "Upload file (max 50 MB)"}</button>{message && <span role="status" className="self-center text-xs text-[var(--color-muted)]">{message}</span>}</form>;
}
