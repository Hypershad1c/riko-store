"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/config";

type Message = { id: string; body: string; createdAt: string; senderName: string; senderRole: string | null; mine: boolean };

export function OrderConversation({ orderId, initialMessages, dictionary }: { orderId: string; initialMessages: Message[]; dictionary: Dictionary }) {
  const [messages, setMessages] = useState(initialMessages); const [body, setBody] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    const refresh = async () => { try { const response = await fetch(`/api/orders/${orderId}/messages`, { cache: "no-store" }); if (response.ok) { const data = await response.json(); if (live) setMessages(data.messages); } } catch { /* Keep the latest messages already displayed. */ } };
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => { live = false; window.clearInterval(timer); };
  }, [orderId]);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); if (!body.trim()) return; setBusy(true); setError("");
    try { const response = await fetch(`/api/orders/${orderId}/messages`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ body }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setMessages((current) => [...current, { ...data.message, createdAt: new Date(data.message.createdAt).toISOString() }]); setBody(""); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not send message."); }
    finally { setBusy(false); }
  }
  return <section className="mt-5 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5"><div className="flex items-center justify-between"><div><h2 className="font-semibold">{dictionary.order.messages}</h2><p className="mt-1 text-xs text-[var(--color-muted)]">{dictionary.accountPage.messageHint}</p></div><span className="text-xs text-[var(--color-muted)]">{messages.length}</span></div><div className="mt-4 max-h-96 space-y-3 overflow-y-auto rounded-xl bg-[var(--background)] p-3">{messages.length ? messages.map((message) => <article key={message.id} className={`max-w-[90%] rounded-xl p-3 text-sm ${message.mine ? "ml-auto bg-blue-100 text-blue-950 dark:bg-blue-950 dark:text-blue-100" : "bg-[var(--surface)] text-[var(--color-ink)]"}`}><div className="flex justify-between gap-4 text-[10px] opacity-70"><span>{message.mine ? dictionary.accountPage.you : message.senderName}</span><time>{new Date(message.createdAt).toLocaleString()}</time></div><p className="mt-2 whitespace-pre-wrap break-words">{message.body}</p></article>) : <p className="py-6 text-center text-sm text-[var(--color-muted)]">{dictionary.accountPage.noMessages}</p>}</div><form onSubmit={(event) => void submit(event)} className="mt-3"><label htmlFor={`message-${orderId}`} className="sr-only">{dictionary.order.messages}</label><textarea id={`message-${orderId}`} value={body} onChange={(event) => setBody(event.target.value)} maxLength={4000} rows={3} placeholder={dictionary.accountPage.writeMessage} className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-3 py-2 text-sm"/><div className="mt-2 flex items-center justify-between gap-3"><p role="alert" className="text-xs text-red-700">{error}</p><button disabled={busy || !body.trim()} className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? dictionary.accountPage.sending : dictionary.accountPage.sendMessage}</button></div></form></section>;
}

export function ReviewForm({ orderItemId, dictionary }: { orderItemId: string; dictionary: Dictionary }) {
  const [rating, setRating] = useState("5"); const [body, setBody] = useState(""); const [message, setMessage] = useState(""); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try { const response = await fetch("/api/account/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ orderItemId, rating: Number(rating), body }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setDone(true); setMessage(dictionary.accountPage.thanksReview); }
    catch (reason) { setMessage(reason instanceof Error ? reason.message : "Could not save review."); }
    finally { setBusy(false); }
  }
  if (done) return <p role="status" className="mt-3 text-xs text-emerald-700">{message}</p>;
  return <form onSubmit={(event) => void submit(event)} className="mt-3 rounded-xl bg-[var(--background)] p-3"><p className="text-xs font-semibold">{dictionary.accountPage.howService}</p><div className="mt-2 flex gap-2"><label className="sr-only" htmlFor={`rating-${orderItemId}`}>{dictionary.accountPage.rating}</label><select id={`rating-${orderItemId}`} value={rating} onChange={(event) => setRating(event.target.value)} className="rounded-lg border border-[var(--color-border)]/40 bg-[var(--surface)] px-2 text-sm">{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value === 1 ? "" : "s"}</option>)}</select><button disabled={busy} className="rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy ? dictionary.accountPage.saving : dictionary.accountPage.submitReview}</button></div><textarea value={body} onChange={(event) => setBody(event.target.value)} maxLength={2000} rows={2} placeholder={dictionary.accountPage.reviewPlaceholder} className="mt-2 w-full rounded-lg border border-[var(--color-border)]/40 bg-[var(--surface)] px-3 py-2 text-xs"/>{message && <p role="alert" className="mt-2 text-xs text-red-700">{message}</p>}</form>;
}

export function WishlistButton({ productId, signedIn, initiallySaved, dictionary }: { productId: string; signedIn: boolean; initiallySaved: boolean; dictionary: Dictionary }) {
  const [saved, setSaved] = useState(initiallySaved); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const router = useRouter();
  if (!signedIn) return <Link href="/login" className="mt-3 block rounded-xl border border-[var(--color-border)]/40 px-4 py-3 text-center text-sm font-semibold">{dictionary.accountPage.signInWishlist}</Link>;
  async function toggle() {
    setBusy(true); setError("");
    try { const response = await fetch(`/api/account/wishlist/${productId}`, { method: saved ? "DELETE" : "POST" }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setSaved(data.saved); if (!data.saved) router.refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : dictionary.accountPage.wishlistError); }
    finally { setBusy(false); }
  }
  return <div><button onClick={() => void toggle()} disabled={busy} aria-pressed={saved} className="mt-3 w-full rounded-xl border border-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-primary)] disabled:opacity-50">{busy ? dictionary.accountPage.saving : saved ? dictionary.accountPage.savedWishlist : dictionary.accountPage.saveWishlist}</button>{error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}</div>;
}

export function AccountDeletionForm({ dictionary }: { dictionary: Dictionary }) {
  const router = useRouter(); const [password, setPassword] = useState(""); const [confirmation, setConfirmation] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); if (!window.confirm(dictionary.accountPage.deleteConfirm)) return;
    setBusy(true); setError("");
    try { const response = await fetch("/api/account", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ password, confirmation }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); router.push("/"); router.refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : dictionary.accountPage.wishlistError); }
    finally { setBusy(false); }
  }
  return <form onSubmit={(event) => void submit(event)} className="mt-4 space-y-3"><label className="block text-sm">{dictionary.accountPage.currentPassword}<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-3 py-2.5"/></label><label className="block text-sm">{dictionary.accountPage.typeDelete}<input required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-1 w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-3 py-2.5"/></label>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<button disabled={busy || confirmation !== "DELETE"} className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? dictionary.accountPage.deleting : dictionary.accountPage.deletePermanently}</button></form>;
}
