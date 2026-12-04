import { Role } from "@prisma/client";
import { hasRole, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deliveredFileDownloadUrl } from "@/lib/cloudinary";
import { apiError } from "@/lib/http";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; fileId: string }> }) {
  try {
    const user = await requireUser();
    const { id, fileId } = await params;
    const file = await prisma.deliveredFile.findFirst({ where: { id: fileId, orderItem: { orderId: id } }, include: { orderItem: { include: { order: { select: { buyerId: true } } } } } });
    if (!file) throw new Error("NOT_FOUND");
    if (hasRole(user, Role.SELLER)) { /* staff can access every order file */ }
    else if (user.role !== Role.CLIENT || file.orderItem.order.buyerId !== user.id) throw new Error("FORBIDDEN");
    const url = deliveredFileDownloadUrl(file.publicId, file.format);
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
  } catch (error) { return apiError(error); }
}
