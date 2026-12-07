import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard-shell";
import { getStoreSettings } from "@/lib/settings";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  return <DashboardShell role={user.role} name={user.name} storeName={settings.storeName} dictionary={getDictionary(locale)} locale={locale}>{children}</DashboardShell>;
}

