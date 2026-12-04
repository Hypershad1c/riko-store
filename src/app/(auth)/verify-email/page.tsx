import Link from "next/link";
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main className="mx-auto flex min-h-screen w-full max-w-lg items-center px-5 py-12"><section className="w-full rounded-3xl border border-[var(--color-border)]/30 bg-[var(--surface)] p-8 text-center shadow-xl"><p className="text-4xl">{error ? "⌛" : "✉"}</p><h1 className="mt-5 text-2xl font-bold text-[var(--color-ink)]">{error ? "Link expired or invalid" : "Check your email"}</h1><p className="mt-3 text-[var(--color-muted)]">{error ? "Create a new account to request a fresh verification email." : "Use the verification link we sent you to activate your account."}</p><Link href={error ? "/register" : "/login"} className="mt-6 inline-flex rounded-xl bg-[var(--color-primary)] px-5 py-3 font-semibold text-white">{error ? "Create account" : "Go to sign in"}</Link></section></main>;
}
