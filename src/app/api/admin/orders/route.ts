import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { apiError } from "@/lib/http";

export async function GET() {
  try {
    await requireRole(Role.SELLER);
    const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 250, include: { buyer: { select: { id: true, name: true, email: true } }, items: true } });
    return Response.json({ orders });
  } catch (error) { return apiError(error); }
}
