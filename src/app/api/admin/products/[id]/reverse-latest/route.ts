import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { reverseSellerAction } from "@/lib/reversal";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };
export async function POST(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    z.object({ confirm: z.literal(true) }).parse(await request.json());
    const product = await prisma.product.findUnique({ where: { id }, select: { id: true } });
    if (!product) throw new Error("NOT_FOUND");
    const sellerLogs = await prisma.auditLog.findMany({
      where: { role: Role.SELLER, entityType: "product", entityId: id, action: { in: ["product.create", "product.update", "product.delete"] } },
      orderBy: { createdAt: "desc" }, take: 100,
    });
    if (!sellerLogs.length) throw new Error("NOT_FOUND");
    const reversals = await prisma.auditLog.findMany({ where: { action: "seller.action.reverse", entityType: "audit-log", entityId: { in: sellerLogs.map((item) => item.id) } }, select: { entityId: true } });
    const reversedIds = new Set(reversals.map((item) => item.entityId));
    const latest = sellerLogs.find((log) => !reversedIds.has(log.id));
    if (!latest) throw new Error("NOT_FOUND");
    return Response.json(await reverseSellerAction(request, actor, latest));
  } catch (error) { return apiError(error); }
}
