import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { defaultSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/dashboard/settings-form";
import { PwaSettings } from "@/components/pwa-settings";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function SettingsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.SELLER)) redirect("/dashboard");
  const [settings, locale] = await Promise.all([
    prisma.storeSettings.findUnique({ where: { id: "store" } }),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  return <div className="space-y-6">
    {hasRole(user, Role.ADMIN) && <SettingsForm
      initial={settings ? { storeName: settings.storeName, currency: settings.currency, primaryColor: settings.primaryColor, primaryHover: settings.primaryHover, darkColor: settings.darkColor, textColor: settings.textColor, mutedColor: settings.mutedColor, borderColor: settings.borderColor } : defaultSettings}
      dictionary={t}
    />}
    <PwaSettings copy={t.pwa} staff />
  </div>;
}
