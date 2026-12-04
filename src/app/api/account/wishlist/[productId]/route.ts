import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

export async function POST(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await requireRole(Role.CLIENT); const { productId } = await params;
    if (user.role !== Role.CLIENT) throw new Error("FORBIDDEN");
    const product = await prisma.product.findFirst({ where: { id: productId, visible: true, deletedAt: null, category: { deletedAt: null } }, select: { id: true } });
    if (!product) throw new Error("NOT_FOUND");
    const item = await prisma.wishlistItem.upsert({ where: { userId_productId: { userId: user.id, productId } }, create: { userId: user.id, productId }, update: {} });
    await writeAudit(request, { userId: user.id, role: user.role, action: "wishlist.add", entityType: "wishlist-item", entityId: item.id, after: { productId } });
    return Response.json({ saved: true });
  } catch (error) { return apiError(error); }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await requireRole(Role.CLIENT); const { productId } = await params;
    if (user.role !== Role.CLIENT) throw new Error("FORBIDDEN");
    const item = await prisma.wishlistItem.findUnique({ where: { userId_productId: { userId: user.id, productId } } });
    if (item) {
      await prisma.$transaction(async (tx) => {
        await tx.wishlistItem.delete({ where: { id: item.id } });
        await writeAudit(request, { userId: user.id, role: user.role, action: "wishlist.remove", entityType: "wishlist-item", entityId: item.id, before: { productId } }, tx);
      });
    }
    return Response.json({ saved: false });
  } catch (error) { return apiError(error); }
}
