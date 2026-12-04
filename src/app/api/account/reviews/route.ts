import { OrderStatus, Role } from "@prisma/client";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

const schema = z.object({ orderItemId: z.string().min(1), rating: z.number().int().min(1).max(5), body: z.string().trim().max(2000).optional().transform((value) => value || null) });
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.CLIENT);
    if (actor.role !== Role.CLIENT) throw new Error("FORBIDDEN");
    const input = schema.parse(await request.json());
    const item = await prisma.orderItem.findUnique({ where: { id: input.orderItemId }, include: { order: { select: { buyerId: true, status: true } } } });
    if (!item || item.order.buyerId !== actor.id) throw new Error("NOT_FOUND");
    if (item.order.status !== OrderStatus.DELIVERED || !item.productId) throw new Error("FORBIDDEN");
    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({ data: { userId: actor.id, productId: item.productId!, orderItemId: item.id, rating: input.rating, body: input.body } });
      await writeAudit(request, { userId: actor.id, role: actor.role, action: "review.create", entityType: "review", entityId: created.id, after: { productId: item.productId, orderItemId: item.id, rating: created.rating, body: created.body } }, tx);
      return created;
    });
    return Response.json({ review }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return Response.json({ error: "You have already reviewed this service purchase." }, { status: 409 });
    return apiError(error);
  }
}
