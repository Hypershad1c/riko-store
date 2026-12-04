import { OrderStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.CLIENT);
    const { id } = await params;
    const order = await prisma.order.findFirst({ where: { id, buyerId: actor.id } });
    if (!order) throw new Error("NOT_FOUND");
    if (order.status !== OrderStatus.NOT_CONFIRMED) throw new Error("CONFLICT");
    const updated = await prisma.$transaction(async (tx) => {
      const changed = await tx.order.updateMany({ where: { id, buyerId: actor.id, status: OrderStatus.NOT_CONFIRMED }, data: { status: OrderStatus.CANCELLED } });
      if (changed.count !== 1) throw new Error("CONFLICT");
      await writeAudit(request, { userId: actor.id, role: actor.role, action: "order.cancel", entityType: "order", entityId: id, before: { status: order.status }, after: { status: OrderStatus.CANCELLED } }, tx);
      return tx.order.findUniqueOrThrow({ where: { id } });
    });
    try { await sendEmail(order.buyerEmail, `Order ${id} cancelled`, `<p>Your order <strong>${id}</strong> has been cancelled.</p>`); } catch (error) { console.error("Order status email could not be sent", error); }
    return Response.json({ order: updated });
  } catch (error) { return apiError(error); }
}
