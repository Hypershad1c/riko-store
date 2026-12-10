import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { canDeleteUser } from "@/lib/user-deletion-policy";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

type Context = { params: Promise<{ id: string }> };
const schema = z.object({ email: z.string().trim().email().max(254) });

export async function DELETE(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    const input = schema.parse(await request.json());
    const target = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, role: true, emailVerifiedAt: true, createdAt: true },
    });
    if (!target) throw new Error("NOT_FOUND");
    if (!canDeleteUser({ id: actor.id, role: actor.role }, { id: target.id, role: target.role })) {
      throw new Error("FORBIDDEN");
    }
    if (input.email.toLowerCase() !== target.email.toLowerCase()) {
      return Response.json({ error: "Type the account email exactly to confirm deletion." }, { status: 400 });
    }

    const deleted = await prisma.$transaction(async (tx) => {
      const current = await tx.user.findUnique({
        where: { id },
        select: { id: true, email: true, name: true, role: true, emailVerifiedAt: true, createdAt: true },
      });
      if (!current) throw new Error("NOT_FOUND");
      if (!canDeleteUser({ id: actor.id, role: actor.role }, { id: current.id, role: current.role })) {
        throw new Error("FORBIDDEN");
      }
      if (input.email.toLowerCase() !== current.email.toLowerCase()) return false;

      const orders = await tx.order.findMany({ where: { buyerId: id }, select: { id: true } });
      for (const order of orders) {
        await tx.order.update({
          where: { id: order.id },
          data: {
            buyerId: null,
            buyerEmail: `deleted+${order.id}@privacy.invalid`,
            buyerName: null,
            requirements: null,
          },
        });
      }

      await writeAudit(request, {
        userId: actor.id,
        role: actor.role,
        action: "user.delete",
        entityType: "user",
        entityId: id,
        before: { ...current, orderCount: orders.length },
        after: { accountDeleted: true, anonymizedOrderCount: orders.length },
      }, tx);
      await tx.user.delete({ where: { id } });
      return true;
    });

    if (!deleted) {
      return Response.json({ error: "The account email changed. Refresh and try again." }, { status: 409 });
    }
    return Response.json({ deleted: true, id, email: target.email });
  } catch (error) {
    return apiError(error);
  }
}
