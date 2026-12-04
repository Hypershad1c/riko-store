import { CouponScope, DiscountType, Prisma } from "@prisma/client";
import { z } from "zod";

export const cartInputSchema = z.object({
  items: z.array(z.object({ productId: z.string().min(1).max(64), quantity: z.number().int().min(1).max(20) })).min(1).max(20),
  couponCode: z.string().trim().max(32).optional().transform((value) => value?.toUpperCase() || undefined),
  requirements: z.string().trim().max(4000).optional().transform((value) => value || undefined),
}).superRefine((value, context) => {
  const ids = value.items.map((line) => line.productId);
  if (new Set(ids).size !== ids.length) context.addIssue({ code: "custom", path: ["items"], message: "A service can only appear once in the bag." });
});

export type CartInput = z.infer<typeof cartInputSchema>;
type CheckoutDb = Pick<Prisma.TransactionClient, "product" | "coupon" | "singleCouponRedemption" | "storeSettings">;

export async function quoteCart(db: CheckoutDb, userId: string, input: CartInput) {
  const ids = input.items.map((line) => line.productId);
  const products = await db.product.findMany({ where: { id: { in: ids }, visible: true, deletedAt: null, category: { deletedAt: null } }, include: { category: { select: { id: true } } } });
  if (products.length !== ids.length) throw new Error("CART_UNAVAILABLE");
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines = input.items.map((line) => {
    const product = byId.get(line.productId)!;
    const unitCents = Math.round(Number(product.price) * 100);
    return { product, quantity: line.quantity, unitCents, lineCents: unitCents * line.quantity };
  });
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineCents, 0);
  const settings = await db.storeSettings.findUnique({ where: { id: "store" }, select: { currency: true } });
  let discountCents = 0;
  let appliedCoupon: { id: string; code: string; onePerClient: boolean } | null = null;
  if (input.couponCode) {
    const coupon = await db.coupon.findUnique({ where: { code: input.couponCode } });
    if (!coupon || !coupon.active || coupon.deletedAt) throw new Error("COUPON_INVALID");
    if (coupon.expiresAt && coupon.expiresAt <= new Date()) throw new Error("COUPON_EXPIRED");
    if (coupon.maxUses !== null && coupon.uses >= coupon.maxUses) throw new Error("COUPON_EXHAUSTED");
    if (coupon.onePerClient) {
      const used = await db.singleCouponRedemption.findUnique({ where: { couponId_userId: { couponId: coupon.id, userId } }, select: { id: true } });
      if (used) throw new Error("COUPON_USED");
    }
    const eligibleCents = coupon.scope === CouponScope.PRODUCT
      ? lines.filter((line) => line.product.id === coupon.productId).reduce((sum, line) => sum + line.lineCents, 0)
      : coupon.scope === CouponScope.CATEGORY
        ? lines.filter((line) => line.product.categoryId === coupon.categoryId).reduce((sum, line) => sum + line.lineCents, 0)
        : subtotalCents;
    if (!eligibleCents) throw new Error("COUPON_INAPPLICABLE");
    discountCents = coupon.discountType === DiscountType.PERCENTAGE
      ? Math.round(eligibleCents * Number(coupon.value) / 100)
      : Math.min(eligibleCents, Math.round(Number(coupon.value) * 100));
    appliedCoupon = { id: coupon.id, code: coupon.code, onePerClient: coupon.onePerClient };
  }
  const quote = {
    lines: lines.map(({ product, quantity, unitCents, lineCents }) => ({ productId: product.id, name: product.name, price: unitCents / 100, deliveryDays: product.deliveryDays, quantity, lineTotal: lineCents / 100 })),
    subtotal: subtotalCents / 100,
    discount: discountCents / 100,
    total: (subtotalCents - discountCents) / 100,
    currency: settings?.currency ?? "USD",
    couponCode: appliedCoupon?.code ?? null,
  };
  return { quote, products: lines, coupon: appliedCoupon, subtotalCents, discountCents };
}

export const toMoney = (cents: number) => new Prisma.Decimal((cents / 100).toFixed(2));
