import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { productSnapshot } from "@/lib/audit-data";
import { apiError } from "@/lib/http";
import { isProductImageUrl } from "@/lib/cloudinary";
import { assertSameOrigin } from "@/lib/security";

const schema = z.object({ name: z.string().trim().min(3).max(120), description: z.string().trim().min(10).max(10000), price: z.coerce.number().finite().positive().max(10000000), deliveryDays: z.coerce.number().int().min(1).max(365), categoryId: z.string().min(1), visible: z.boolean(), mostOrdered: z.boolean().optional().default(false), images: z.array(z.object({ publicId: z.string().min(1).max(240), secureUrl: z.string().url().refine(isProductImageUrl), position: z.number().int().min(0).max(7) })).max(8) });
const include = { images: { orderBy: { position: "asc" as const } } };
const slug = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.SELLER);
    const { id } = await context.params;
    const input = schema.parse(await request.json());
    const beforeRecord = await prisma.product.findUnique({ where: { id }, include });
    if (!beforeRecord || beforeRecord.deletedAt) throw new Error("NOT_FOUND");
    const category = await prisma.category.findFirst({ where: { id: input.categoryId, deletedAt: null } });
    if (!category) throw new Error("NOT_FOUND");
    const before = productSnapshot(beforeRecord);
    const product = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      return tx.product.update({
        where: { id },
        data: {
          name: input.name, slug: `${slug(input.name)}-${id.slice(0, 6)}`, description: input.description,
          price: input.price, deliveryDays: input.deliveryDays, categoryId: input.categoryId,
          visible: input.visible, mostOrdered: input.mostOrdered,
          images: { create: input.images.map((image) => ({ ...image })) },
        }, include,
      });
    });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "product.update", entityType: "product", entityId: id, before, after: productSnapshot(product) });
    return Response.json({ product });
  } catch (error) { return apiError(error); }
}

export async function DELETE(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.SELLER);
    const { id } = await context.params;
    const beforeRecord = await prisma.product.findUnique({ where: { id }, include });
    if (!beforeRecord || beforeRecord.deletedAt) throw new Error("NOT_FOUND");
    const product = await prisma.product.update({ where: { id }, data: { deletedAt: new Date() }, include });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "product.delete", entityType: "product", entityId: id, before: productSnapshot(beforeRecord), after: productSnapshot(product) });
    return Response.json({ product });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    z.object({ restore: z.literal(true) }).parse(await request.json());
    const beforeRecord = await prisma.product.findUnique({ where: { id }, include });
    if (!beforeRecord) throw new Error("NOT_FOUND");
    if (!beforeRecord.deletedAt) throw new Error("CONFLICT");
    const product = await prisma.product.update({ where: { id }, data: { deletedAt: null }, include });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "product.restore", entityType: "product", entityId: id, before: productSnapshot(beforeRecord), after: productSnapshot(product) });
    return Response.json({ product });
  } catch (error) { return apiError(error); }
}
