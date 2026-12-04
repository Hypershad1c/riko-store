import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canChangeRole, requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    const { role } = z.object({ role: z.nativeEnum(Role) }).parse(await request.json());
    const before = await prisma.user.findUnique({ where: { id }, select: { id: true, email: true, name: true, role: true, emailVerifiedAt: true, disabledAt: true, createdAt: true } });
    if (!before) throw new Error("NOT_FOUND");
    if (!canChangeRole(actor.role, before.role, role)) throw new Error("FORBIDDEN");
    if (before.role === role) return Response.json({ user: before });
    const user = await prisma.user.update({ where: { id }, data: { role }, select: { id: true, email: true, name: true, role: true, emailVerifiedAt: true, disabledAt: true, createdAt: true } });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "user.role.change", entityType: "user", entityId: id, before, after: user });
    return Response.json({ user });
  } catch (error) { return apiError(error); }
}
