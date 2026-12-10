import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { attachAuditActors } from "@/lib/audit";
import { AuditLogViewer } from "@/components/dashboard/audit-log-viewer";
import { getDictionary, getLocale } from "@/i18n/config";

type Params = Promise<{ userId?: string; action?: string; from?: string; to?: string }>;
export default async function LogsPage({ searchParams }: { searchParams: Params }) {
  const actor = await currentUser();
  if (!actor) redirect("/login");
  if (!hasRole(actor, Role.SUPERADMIN)) redirect("/dashboard");
  const params = await searchParams;
  const validDate = (value?: string) => value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
  const from = validDate(params.from); const to = validDate(params.to);
  const [logs, users, locale] = await Promise.all([
    prisma.auditLog.findMany({
      where: {
        ...(params.userId ? { userId: params.userId } : {}),
        ...(params.action ? { action: { contains: params.action, mode: "insensitive" as const } } : {}),
        ...((from || to) ? { createdAt: { ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}), ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}) } } : {}),
      }, orderBy: { createdAt: "desc" }, take: 250,
    }),
    prisma.user.findMany({ select: { id: true, email: true, name: true }, orderBy: { email: "asc" }, take: 1000 }),
    getLocale(),
  ]);
  const logsWithActors = await attachAuditActors(logs);
  const t = getDictionary(locale);
  const reversed = logs.length ? await prisma.auditLog.findMany({ where: { action: "seller.action.reverse", entityType: "audit-log", entityId: { in: logs.map((log) => log.id) } }, select: { entityId: true } }) : [];
  return <AuditLogViewer
    logs={logsWithActors.map((log) => ({ ...log, createdAt: log.createdAt.toISOString() }))}
    users={users}
    reversedIds={reversed.map((item) => item.entityId).filter((id): id is string => Boolean(id))}
    filters={{ userId: params.userId ?? "", action: params.action ?? "", from: from ?? "", to: to ?? "" }}
    dictionary={t}
    locale={locale}
  />;
}
