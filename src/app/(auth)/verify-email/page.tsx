import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const locale = await getLocale();
  const t = getDictionary(locale);
  return <main className="auth-shell mx-auto flex min-h-screen w-full max-w-lg items-center px-5 py-12"><section className="auth-card w-full rounded-3xl border border-[var(--color-border)]/30 bg-[var(--surface)] p-8 text-center shadow-xl"><p className={error ? "auth-status-error mx-auto grid size-14 place-items-center text-2xl" : "auth-status-success mx-auto grid size-14 place-items-center text-2xl"} aria-hidden="true">{error ? "✕" : "✓"}</p><h1 className="mt-5 text-2xl font-bold text-[var(--color-ink)]">{error ? t.auth.linkExpired : t.auth.checkEmail}</h1><p className="mt-3 text-[var(--color-muted)]">{error ? t.auth.createNewAccount : t.auth.useVerificationLink}</p><Link href={error ? "/register" : "/login"} className="mt-6 inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-3 font-semibold text-white">{error ? t.auth.createAccount : t.auth.goToSignIn}</Link></section></main>;
}
