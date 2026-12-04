import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

const schema = z.object({
  code: z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9_-]+$/).transform((value) => value.toUpperCase()),
  discountType: z.enum(["PERCENTAGE", "FIXED"]), value: z.coerce.number().positive().max(1000000),
  scope: z.enum(["PRODUCT", "CATEGORY", "CART"]), productId: z.string().optional().nullable(), categoryId: z.string().optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(), maxUses: z.coerce.number().int().positive().max(10000000).optional().nullable(),
  onePerClient: z.boolean(), active: z.boolean(),
}).superRefine((coupon, context) => {
  if (coupon.discountType === "PERCENTAGE" && coupon.value > 100) context.addIssue({ code: "custom", path: ["value"], message: "Percentage discounts cannot exceed 100%." });
  if (coupon.scope === "PRODUCT" && !coupon.productId) context.addIssue({ code: "custom", path: ["productId"], message: "Choose a product for this coupon." });
  if (coupon.scope === "CATEGORY" && !coupon.categoryId) context.addIssue({ code: "custom", path: ["categoryId"], message: "Choose a category for this coupon." });
});
type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    const input = schema.parse(await request.json());
    if (input.scope === "PRODUCT" && !(await prisma.product.findFirst({ where: { id: input.productId!, deletedAt: null } }))) throw new Error("NOT_FOUND");
    if (input.scope === "CATEGORY" && !(await prisma.category.findFirst({ where: { id: input.categoryId!, deletedAt: null } }))) throw new Error("NOT_FOUND");
    const before = await prisma.coupon.findUnique({ where: { id } });
    if (!before) throw new Error("NOT_FOUND");
    const coupon = await prisma.coupon.update({ where: { id }, data: { ...input, value: input.value, expiresAt: input.expiresAt ? new Date(input.expiresAt) : null, deletedAt: input.active ? null : before.deletedAt } });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "coupon.update", entityType: "coupon", entityId: id, before, after: coupon });
    return Response.json({ coupon });
  } catch (error) { return apiError(error); }
}

export async function DELETE(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    const before = await prisma.coupon.findUnique({ where: { id } });
    if (!before) throw new Error("NOT_FOUND");
    if (before.deletedAt) throw new Error("CONFLICT");
    const coupon = await prisma.coupon.update({ where: { id }, data: { deletedAt: new Date(), active: false } });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "coupon.delete", entityType: "coupon", entityId: id, before, after: coupon });
    return Response.json({ coupon });
  } catch (error) { return apiError(error); }
}
