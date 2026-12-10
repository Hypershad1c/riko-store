import { Prisma, Role, type Prisma as PrismaTypes } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requestMeta } from "@/lib/security";

type AuditInput = {
  userId?: string | null;
  role?: Role | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
};

export async function writeAudit(request: Request, input: AuditInput, db: Pick<PrismaTypes.TransactionClient, "auditLog"> = prisma) {
  const meta = requestMeta(request);
  const json = (value: unknown) => value === undefined ? undefined : value === null ? Prisma.JsonNull : JSON.parse(JSON.stringify(value));
  await db.auditLog.create({
    data: {
      ...input,
      before: json(input.before),
      after: json(input.after),
      ...meta,
    },
  });
}

export async function attachAuditActors<T extends { userId: string | null }>(logs: T[]) {
  const userIds = [...new Set(logs.map((log) => log.userId).filter((id): id is string => Boolean(id)))];
  const actors = userIds.length
    ? await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, email: true, name: true } })
    : [];
  const actorsById = new Map(actors.map((actor) => [actor.id, actor]));
  return logs.map((log) => ({ ...log, user: log.userId ? actorsById.get(log.userId) ?? null : null }));
}
