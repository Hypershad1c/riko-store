import { CouponScope, DiscountType, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

const schema = z.object({
  code: z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9_-]+$/).transform((value) => value.toUpperCase()),
  discountType: z.nativeEnum(DiscountType),
  value: z.coerce.number().positive().max(1000000),
  scope: z.nativeEnum(CouponScope).default(CouponScope.CART),
  productId: z.string().optional().nullable(), categoryId: z.string().optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(), maxUses: z.coerce.number().int().positive().max(10000000).optional().nullable(),
  onePerClient: z.boolean().default(false), active: z.boolean().default(true),
}).superRefine((coupon, context) => {
  if (coupon.discountType === DiscountType.PERCENTAGE && coupon.value > 100) context.addIssue({ code: "custom", path: ["value"], message: "Percentage discounts cannot exceed 100%." });
  if (coupon.scope === CouponScope.PRODUCT && !coupon.productId) context.addIssue({ code: "custom", path: ["productId"], message: "Choose a product for this coupon." });
  if (coupon.scope === CouponScope.CATEGORY && !coupon.categoryId) context.addIssue({ code: "custom", path: ["categoryId"], message: "Choose a category for this coupon." });
});

async function checkTarget(data: z.infer<typeof schema>) {
  if (data.scope === CouponScope.PRODUCT && !(await prisma.product.findFirst({ where: { id: data.productId!, deletedAt: null } }))) throw new Error("NOT_FOUND");
  if (data.scope === CouponScope.CATEGORY && !(await prisma.category.findFirst({ where: { id: data.categoryId!, deletedAt: null } }))) throw new Error("NOT_FOUND");
}

export async function GET() {
  try {
    await requireRole(Role.ADMIN);
    const [coupons, products, categories] = await Promise.all([
      prisma.coupon.findMany({ include: { product: { select: { name: true } }, category: { select: { name: true } } }, orderBy: { createdAt: "desc" } }),
      prisma.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
      prisma.category.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    ]);
    return Response.json({ coupons, products, categories });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const input = schema.parse(await request.json());
    await checkTarget(input);
    const coupon = await prisma.coupon.create({ data: { ...input, value: input.value, expiresAt: input.expiresAt ? new Date(input.expiresAt) : null } });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "coupon.create", entityType: "coupon", entityId: coupon.id, before: null, after: coupon });
    return Response.json({ coupon }, { status: 201 });
  } catch (error) { return apiError(error); }
}
