import { Role, type AuditLog } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { writeAudit } from "@/lib/audit";
import { productSnapshot } from "@/lib/audit-data";
import { deleteProductImage } from "@/lib/cloudinary";
import { z } from "zod";

export async function reverseSellerAction(request: Request, actor: { id: string; role: Role }, log: AuditLog) {
  if (log.role !== Role.SELLER || !log.userId) throw new Error("NOT_FOUND");
  if (!( ["product.create", "product.update", "product.delete"] as string[]).includes(log.action)) throw new Error("FORBIDDEN");
  const alreadyReversed = await prisma.auditLog.findFirst({ where: { action: "seller.action.reverse", entityType: "audit-log", entityId: log.id } });
  if (alreadyReversed) throw new Error("CONFLICT");

  const current = await prisma.product.findUnique({ where: { id: log.entityId ?? "" }, include: { images: true } });
  if (!current) throw new Error("NOT_FOUND");
  const currentSnapshot = productSnapshot(current);
  if (log.action === "product.create") {
    const product = await prisma.product.update({ where: { id: current.id }, data: { deletedAt: new Date() }, include: { images: true } });
    const after = productSnapshot(product);
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "seller.action.reverse", entityType: "audit-log", entityId: log.id, before: currentSnapshot, after });
    return { reversed: log.id, product: after };
  }

  const previous = snapshotSchema.parse(log.before);
  if (previous.id !== current.id) throw new Error("FORBIDDEN");
  const restored = await prisma.$transaction(async (tx) => {
    await tx.productImage.deleteMany({ where: { productId: current.id } });
    return tx.product.update({
      where: { id: current.id },
      data: {
        name: previous.name, slug: previous.slug, description: previous.description,
        price: previous.price, deliveryDays: previous.deliveryDays, visible: previous.visible,
        mostOrdered: previous.mostOrdered, categoryId: previous.categoryId,
        deletedAt: previous.deletedAt ? new Date(previous.deletedAt) : null,
        images: { create: previous.images },
      },
      include: { images: true },
    });
  });
  const after = productSnapshot(restored);
  await writeAudit(request, { userId: actor.id, role: actor.role, action: "seller.action.reverse", entityType: "audit-log", entityId: log.id, before: currentSnapshot, after });
  return { reversed: log.id, product: after };
}

export async function reverseSellerImageUpload(request: Request, actor: { id: string; role: Role }, log: AuditLog) {
  if (log.role !== Role.SELLER || log.action !== "product.image.upload") throw new Error("NOT_FOUND");
  const alreadyReversed = await prisma.auditLog.findFirst({ where: { action: "seller.action.reverse", entityType: "audit-log", entityId: log.id } });
  if (alreadyReversed) throw new Error("CONFLICT");
  const { publicId } = imageSchema.parse(log.after);
  const references = await prisma.productImage.findMany({ where: { publicId }, include: { product: { include: { images: true } } } });
  const before = references.map(({ product }) => productSnapshot(product));
  await deleteProductImage(publicId);
  await prisma.productImage.deleteMany({ where: { publicId } });
  await writeAudit(request, { userId: actor.id, role: actor.role, action: "seller.action.reverse", entityType: "audit-log", entityId: log.id, before: { publicId, products: before }, after: { publicId, deleted: true } });
  return { reversed: log.id, image: publicId };
}

const snapshotSchema = z.object({
  id: z.string(), name: z.string(), slug: z.string(), description: z.string(), price: z.string(),
  deliveryDays: z.number().int(), visible: z.boolean(), mostOrdered: z.boolean(), categoryId: z.string(),
  deletedAt: z.string().nullable(), images: z.array(z.object({ publicId: z.string(), secureUrl: z.string().url(), position: z.number().int() })),
});
const imageSchema = z.object({ publicId: z.string().min(1) });
