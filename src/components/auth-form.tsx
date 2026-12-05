"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/config";

type AuthKind = "login" | "register" | "forgot" | "reset";
const copy: Record<AuthKind, { title: string; intro: string; endpoint: string; button: string }> = {
  login: { title: "Welcome back", intro: "Sign in to manage your account and orders.", endpoint: "/api/auth/login", button: "Sign in" },
  register: { title: "Create your account", intro: "A verified email keeps your account and orders secure.", endpoint: "/api/auth/register", button: "Create account" },
  forgot: { title: "Reset your password", intro: "We’ll email you a secure password reset link.", endpoint: "/api/auth/forgot-password", button: "Send reset link" },
  reset: { title: "Choose a new password", intro: "Use at least 12 characters for your new password.", endpoint: "/api/auth/reset-password", button: "Update password" },
};

export function AuthForm({ kind, token, redirectTo, dictionary }: { kind: AuthKind; token?: string; redirectTo?: string; dictionary: Dictionary }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const item = { ...copy[kind],
    title: kind === "login" ? dictionary.auth.welcome : kind === "register" ? dictionary.auth.createAccount : kind === "forgot" ? dictionary.auth.resetTitle : dictionary.auth.newPassword,
    intro: kind === "login" ? dictionary.auth.loginIntro : kind === "register" ? dictionary.auth.registerIntro : kind === "forgot" ? dictionary.auth.resetIntro : dictionary.auth.newPasswordHint,
    button: kind === "login" ? dictionary.common.signIn : kind === "register" ? dictionary.auth.createAccount : kind === "forgot" ? dictionary.auth.sendReset : dictionary.auth.updatePassword,
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(""); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const data: Record<string, string> = {};
    for (const key of ["email", "password", "name"]) {
      const value = form.get(key);
      if (typeof value === "string" && value) data[key] = value;
    }
    if (kind === "reset") data.token = token ?? "";
    try {
      const response = await fetch(item.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? dictionary.auth.unable);
      setMessage(result.message ?? "Done.");
      if (kind === "login") router.push(redirectTo?.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/");
      if (kind === "reset") window.setTimeout(() => router.push("/login"), 1200);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : dictionary.auth.unable);
    } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg items-center px-5 py-12">
      <section className="w-full rounded-3xl border border-[var(--color-border)]/30 bg-[var(--surface)] p-7 shadow-xl shadow-slate-900/5 sm:p-10">
        <Link href="/" className="text-sm font-bold tracking-wide text-[var(--color-primary)]">← Digital Studio</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-muted)]">{dictionary.auth.accountLabel}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--color-ink)]">{item.title}</h1>
        <p className="mt-3 leading-6 text-[var(--color-muted)]">{item.intro}</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          {kind === "register" && <Field name="name" label={dictionary.auth.fullName} autoComplete="name" required />}
          {kind !== "reset" && <Field name="email" label={dictionary.auth.email} type="email" autoComplete="email" required />}
          {(kind === "login" || kind === "register" || kind === "reset") && <Field name="password" label={kind === "login" ? dictionary.auth.password : dictionary.auth.passwordLong} type="password" autoComplete={kind === "login" ? "current-password" : "new-password"} minLength={kind === "login" ? 1 : 12} required />}
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900 dark:bg-blue-950 dark:text-blue-100">{message}</p>}
          <button disabled={busy || (kind === "reset" && !token)} className="w-full rounded-xl bg-[var(--color-primary)] px-5 py-3.5 font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Please wait…" : item.button}</button>
        </form>
        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {kind === "login" && <><Link href="/forgot-password">{dictionary.auth.forgot}</Link><Link href="/register">{dictionary.auth.createAccount}</Link></>}
          {kind === "register" && <Link href="/login">{dictionary.auth.alreadyRegistered}</Link>}
          {(kind === "forgot" || kind === "reset") && <Link href="/login">{dictionary.auth.backToSignIn}</Link>}
        </div>
      </section>
    </main>
  );
}

function Field(props: { name: string; label: string; type?: string; autoComplete?: string; minLength?: number; required?: boolean }) {
  return <label className="block text-sm font-semibold text-[var(--color-ink)]">{props.label}<input className="mt-2 w-full rounded-xl border border-[var(--color-border)]/60 bg-transparent px-4 py-3 outline-none transition focus:border-[var(--color-primary)] focus:ring-4 focus:ring-blue-600/10" name={props.name} type={props.type ?? "text"} autoComplete={props.autoComplete} minLength={props.minLength} required={props.required} /></label>;
}
