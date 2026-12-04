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
