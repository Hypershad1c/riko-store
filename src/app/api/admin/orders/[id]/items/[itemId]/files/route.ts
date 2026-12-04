import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";
import { uploadDeliveredFile } from "@/lib/cloudinary";

const MAX_BYTES = 50 * 1024 * 1024;
export async function POST(request: Request, { params }: { params: Promise<{ id: string; itemId: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.SELLER);
    const { id, itemId } = await params;
    const item = await prisma.orderItem.findFirst({ where: { id: itemId, orderId: id }, include: { order: true } });
    if (!item) throw new Error("NOT_FOUND");
    if (item.order.status === "NOT_CONFIRMED" || item.order.status === "CANCELLED" || item.order.status === "REFUSE_DELIVERY") throw new Error("CONFLICT");
    const data = await request.formData();
    const file = data.get("file");
    if (!(file instanceof File)) return Response.json({ error: "Choose a file to upload." }, { status: 400 });
    if (file.size < 1 || file.size > MAX_BYTES) return Response.json({ error: "Choose a file up to 50 MB." }, { status: 400 });
    const uploaded = await uploadDeliveredFile(Buffer.from(await file.arrayBuffer()), file.name);
    const delivered = await prisma.deliveredFile.create({ data: { orderItemId: itemId, publicId: uploaded.publicId, originalName: file.name.replace(/[\\/\x00-\x1f\x7f]/g, "_").slice(0, 160), format: uploaded.format, mimeType: file.type || "application/octet-stream", sizeBytes: uploaded.bytes } });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "order.delivery_file.create", entityType: "delivered_file", entityId: delivered.id, after: { orderId: id, orderItemId: itemId, originalName: delivered.originalName, sizeBytes: delivered.sizeBytes } });
    return Response.json({ file: { id: delivered.id, name: delivered.originalName, sizeBytes: delivered.sizeBytes } }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Cloudinary is not configured.") return Response.json({ error: "Private file delivery is unavailable until Cloudinary is configured." }, { status: 503 });
    return apiError(error);
  }
}
