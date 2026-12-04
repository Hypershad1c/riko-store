import { Role } from "@prisma/client";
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

export async function writeAudit(request: Request, input: AuditInput) {
  const meta = requestMeta(request);
  await prisma.auditLog.create({
    data: {
      ...input,
      before: input.before === undefined ? undefined : JSON.parse(JSON.stringify(input.before)),
      after: input.after === undefined ? undefined : JSON.parse(JSON.stringify(input.after)),
      ...meta,
    },
  });
}
