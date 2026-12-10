import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; verified?: string; token?: string }> }) {
  const { error, token, verified } = await searchParams;
  const locale = await getLocale();
  const t = getDictionary(locale);

  if (verified) {
    return (
      <main className="auth-shell mx-auto flex min-h-screen w-full max-w-lg items-center px-5 py-12">
        <section className="auth-card w-full rounded-3xl border border-[var(--color-border)]/30 bg-[var(--surface)] p-8 text-center shadow-xl">
          <p className="auth-status-success mx-auto grid size-14 place-items-center text-2xl" aria-hidden="true">✓</p>
          <h1 className="mt-5 text-2xl font-bold text-[var(--color-ink)]">{t.auth.checkEmail}</h1>
          <p className="mt-3 text-[var(--color-muted)]">{t.auth.useVerificationLink}</p>
          <Link href="/login" className="mt-6 inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-3 font-semibold text-white">
            {t.auth.goToSignIn}
          </Link>
        </section>
      </main>
    );
  }

  if (token && !error) {
    return (
      <main className="auth-shell mx-auto flex min-h-screen w-full max-w-lg items-center px-5 py-12">
        <section className="auth-card w-full rounded-3xl border border-[var(--color-border)]/30 bg-[var(--surface)] p-8 text-center shadow-xl">
          <p className="auth-status-success mx-auto grid size-14 place-items-center text-2xl" aria-hidden="true">✓</p>
          <h1 className="mt-5 text-2xl font-bold text-[var(--color-ink)]">{t.auth.confirmEmailTitle}</h1>
          <p className="mt-3 text-[var(--color-muted)]">{t.auth.confirmEmailPrompt}</p>
          <form action="/api/auth/verify-email" method="post" className="mt-6">
            <input type="hidden" name="token" value={token} />
            <button type="submit" className="inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-3 font-semibold text-white transition-opacity hover:opacity-90">
              {t.auth.confirmEmailButton}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-shell mx-auto flex min-h-screen w-full max-w-lg items-center px-5 py-12">
      <section className="auth-card w-full rounded-3xl border border-[var(--color-border)]/30 bg-[var(--surface)] p-8 text-center shadow-xl">
        <p className="auth-status-error mx-auto grid size-14 place-items-center text-2xl" aria-hidden="true">✕</p>
        <h1 className="mt-5 text-2xl font-bold text-[var(--color-ink)]">{t.auth.linkExpired}</h1>
        <p className="mt-3 text-[var(--color-muted)]">{t.auth.createNewAccount}</p>
        <Link href="/register" className="mt-6 inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-3 font-semibold text-white">
          {t.auth.createAccount}
        </Link>
      </section>
    </main>
  );
}
