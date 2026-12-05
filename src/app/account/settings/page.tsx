import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { StoreHeader } from "@/components/storefront";
import { AccountDeletionForm } from "@/components/account-extras";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function AccountSettingsPage() {
  const user = await currentUser(); if (!user) redirect("/login"); if (user.role !== Role.CLIENT) redirect("/dashboard");
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]); const t = getDictionary(locale);
  return <main className="min-h-screen bg-[var(--background)]"><StoreHeader storeName={settings.storeName}/><div className="mx-auto max-w-3xl px-5 py-10"><Link href="/account" className="text-sm text-[var(--color-primary)]">← Account</Link><h1 className="mt-4 text-3xl font-bold text-[var(--color-ink)]">{t.account.dataAndPrivacy}</h1><section className="mt-7 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-6"><h2 className="font-semibold">{t.accountPage.personalInfo}</h2><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-xs text-[var(--color-muted)]">{t.accountPage.name}</dt><dd className="mt-1 font-medium">{user.name || t.accountPage.notSet}</dd></div><div><dt className="text-xs text-[var(--color-muted)]">{t.accountPage.email}</dt><dd className="mt-1 font-medium">{user.email}</dd></div><div><dt className="text-xs text-[var(--color-muted)]">{t.accountPage.joined}</dt><dd className="mt-1 font-medium">{user.createdAt.toLocaleDateString()}</dd></div><div><dt className="text-xs text-[var(--color-muted)]">{t.accountPage.emailStatus}</dt><dd className="mt-1 font-medium">{user.emailVerifiedAt ? t.accountPage.verified : t.accountPage.notVerified}</dd></div></dl></section><section className="mt-4 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-6"><h2 className="font-semibold">{t.accountPage.downloadData}</h2><p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{t.accountPage.dataHint}</p><a href="/api/account/export" className="mt-4 inline-flex rounded-xl border border-[var(--color-border)]/40 px-4 py-2.5 text-sm font-semibold">{t.accountPage.downloadAccount}</a></section><section className="mt-4 rounded-2xl border border-red-200 bg-[var(--surface)] p-6"><h2 className="font-semibold text-red-800">{t.accountPage.deleteAccount}</h2><p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{t.accountPage.deleteHint}</p><AccountDeletionForm dictionary={t}/></section></div></main>;
}
