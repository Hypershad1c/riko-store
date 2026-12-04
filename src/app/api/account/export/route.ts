import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { writeAudit } from "@/lib/audit";

export async function GET(request: Request) {
  try {
    const user = await requireRole(Role.CLIENT);
    if (user.role !== Role.CLIENT) throw new Error("FORBIDDEN");
    const [profile, orders, reviews, wishlist, couponRedemptions] = await Promise.all([
      prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { id: true, email: true, name: true, role: true, emailVerifiedAt: true, createdAt: true } }),
      prisma.order.findMany({ where: { buyerId: user.id }, orderBy: { createdAt: "asc" }, include: { items: { include: { deliveredFiles: { select: { originalName: true, mimeType: true, sizeBytes: true, createdAt: true } } } }, messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true, role: true } } } }, redemption: { select: { coupon: { select: { code: true } }, createdAt: true } } } }),
      prisma.review.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" }, select: { rating: true, body: true, createdAt: true, product: { select: { name: true } }, orderItem: { select: { orderId: true } } } }),
      prisma.wishlistItem.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" }, select: { createdAt: true, product: { select: { name: true, slug: true } } } }),
      prisma.couponRedemption.findMany({ where: { userId: user.id }, orderBy: { createdAt: "asc" }, select: { createdAt: true, coupon: { select: { code: true } }, orderId: true } }),
    ]);
    await writeAudit(request, { userId: user.id, role: user.role, action: "account.data_export", entityType: "user", entityId: user.id });
    const payload = { exportedAt: new Date().toISOString(), profile, orders, reviews, wishlist, couponRedemptions };
    return new Response(JSON.stringify(payload, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="account-data-${user.id}.json"`, "Cache-Control": "private, no-store" } });
  } catch (error) { return apiError(error); }
}
