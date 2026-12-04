import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { productSnapshot } from "@/lib/audit-data";
import { apiError } from "@/lib/http";
import { isProductImageUrl } from "@/lib/cloudinary";
import { assertSameOrigin } from "@/lib/security";

const imageSchema = z.object({ publicId: z.string().min(1).max(240), secureUrl: z.string().url().refine(isProductImageUrl), position: z.number().int().min(0).max(7) });
const schema = z.object({ name: z.string().trim().min(3).max(120), description: z.string().trim().min(10).max(10000), price: z.coerce.number().finite().positive().max(10000000), deliveryDays: z.coerce.number().int().min(1).max(365), categoryId: z.string().min(1), visible: z.boolean(), mostOrdered: z.boolean().optional().default(false), images: z.array(imageSchema).max(8) });
const include = { images: { orderBy: { position: "asc" as const } } };
const slug = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function GET() {
  try {
    await requireRole(Role.SELLER);
    const [products, categories] = await Promise.all([
      prisma.product.findMany({ include: { ...include, category: { select: { name: true } } }, orderBy: { updatedAt: "desc" } }),
      prisma.category.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    ]);
    return Response.json({ products, categories });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.SELLER);
    const input = schema.parse(await request.json());
    const category = await prisma.category.findFirst({ where: { id: input.categoryId, deletedAt: null } });
    if (!category) throw new Error("NOT_FOUND");
    const id = crypto.randomUUID();
    const product = await prisma.product.create({
      data: {
        id, name: input.name, slug: `${slug(input.name)}-${id.slice(0, 6)}`, description: input.description,
        price: input.price, deliveryDays: input.deliveryDays, categoryId: input.categoryId,
        visible: input.visible, mostOrdered: input.mostOrdered,
        images: { create: input.images.map((image) => ({ ...image })) },
      }, include,
    });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "product.create", entityType: "product", entityId: id, before: null, after: productSnapshot(product) });
    return Response.json({ product }, { status: 201 });
  } catch (error) { return apiError(error); }
}
