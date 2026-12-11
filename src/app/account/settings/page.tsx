import Link from "next/link";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { Footer, StoreHeader } from "@/components/storefront";
import { AccountDeletionForm } from "@/components/account-extras";
import { PwaSettings } from "@/components/pwa-settings";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function AccountSettingsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== Role.CLIENT) redirect("/dashboard");
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  const t = getDictionary(locale);
  return (
    <main className="store-page min-h-screen bg-background">
      <StoreHeader storeName={settings.storeName} />
      <div className="store-route-content mx-auto max-w-3xl px-5 py-9 sm:py-12">
        <Link href="/account" className="store-route-back">← {t.auth.accountLabel}</Link>
        <p className="store-route-kicker">{t.auth.accountLabel}</p>
        <h1 className="store-route-title">{t.account.dataAndPrivacy}</h1>
        <section className="account-info-card mt-7 rounded-2xl border bg-surface p-6"><h2 className="font-semibold text-ink">{t.accountPage.personalInfo}</h2><dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-xs text-muted">{t.accountPage.name}</dt><dd className="mt-1 font-medium text-ink">{user.name || t.accountPage.notSet}</dd></div><div><dt className="text-xs text-muted">{t.accountPage.email}</dt><dd className="mt-1 break-all font-medium text-ink">{user.email}</dd></div><div><dt className="text-xs text-muted">{t.accountPage.joined}</dt><dd className="mt-1 font-medium text-ink">{user.createdAt.toLocaleDateString()}</dd></div><div><dt className="text-xs text-muted">{t.accountPage.emailStatus}</dt><dd className="mt-1 font-medium text-ink">{user.emailVerifiedAt ? t.accountPage.verified : t.accountPage.notVerified}</dd></div></dl></section>
        <PwaSettings copy={t.pwa} />
        <section className="account-info-card mt-4 rounded-2xl border bg-surface p-6"><h2 className="font-semibold text-ink">{t.accountPage.downloadData}</h2><p className="mt-2 text-sm leading-6 text-muted">{t.accountPage.dataHint}</p><a href="/api/account/export" className="account-action mt-4 inline-flex">{t.accountPage.downloadAccount}</a></section>
        <section className="account-delete-card mt-4 rounded-2xl border bg-surface p-6"><h2 className="font-semibold">{t.accountPage.deleteAccount}</h2><p className="mt-2 text-sm leading-6 text-muted">{t.accountPage.deleteHint}</p><AccountDeletionForm dictionary={t} /></section>
      </div>
      <Footer storeName={settings.storeName} dictionary={t} accountHref="/account" />
    </main>
  );
}
