import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireRole(Role.CLIENT);
    if (user.role !== Role.CLIENT) throw new Error("FORBIDDEN");
    const items = await prisma.wishlistItem.findMany({ where: { userId: user.id, product: { visible: true, deletedAt: null, category: { deletedAt: null } } }, orderBy: { createdAt: "desc" }, include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 }, category: { select: { name: true } } } } } });
    return Response.json({ items });
  } catch (error) { return apiError(error); }
}
