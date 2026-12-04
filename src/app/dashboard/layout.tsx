import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard-shell";
import { getStoreSettings } from "@/lib/settings";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const settings = await getStoreSettings();
  return <DashboardShell role={user.role} name={user.name} storeName={settings.storeName}>{children}</DashboardShell>;
}
