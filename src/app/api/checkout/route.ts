import { Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { cartInputSchema, quoteCart, toMoney } from "@/lib/checkout";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { sendEmail, newOrderAdminEmailContent } from "@/lib/email";
import { orderCreatedNotice, sendPushToUsers, staffUserIds } from "@/lib/push";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await currentUser();
    if (!user) throw new Error("UNAUTHENTICATED");
    if (user.role !== Role.CLIENT) throw new Error("FORBIDDEN");
    if (!user.emailVerifiedAt || user.disabledAt) throw new Error("FORBIDDEN");
    const input = cartInputSchema.parse(await request.json());
    let order;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        order = await prisma.$transaction(async (tx) => {
          const priced = await quoteCart(tx, user.id, input);
          const created = await tx.order.create({
            data: {
              buyerId: user.id, buyerEmail: user.email, buyerName: user.name,
              status: "NOT_CONFIRMED", paid: false,
              subtotal: toMoney(priced.subtotalCents), discount: toMoney(priced.discountCents),
              total: toMoney(priced.subtotalCents - priced.discountCents), currency: priced.quote.currency,
              couponCode: priced.coupon?.code ?? null, requirements: input.requirements ?? null,
              items: { create: priced.products.map(({ product, quantity }) => ({
                productId: product.id, productName: product.name, unitPrice: product.price,
                quantity, deliveryDays: product.deliveryDays,
              })) },
            }, include: { items: true },
          });
          if (priced.coupon) {
            await tx.coupon.update({ where: { id: priced.coupon.id }, data: { uses: { increment: 1 } } });
            await tx.couponRedemption.create({ data: { couponId: priced.coupon.id, userId: user.id, orderId: created.id } });
            if (priced.coupon.onePerClient) await tx.singleCouponRedemption.create({ data: { couponId: priced.coupon.id, userId: user.id, orderId: created.id } });
          }
          await writeAudit(request, { userId: user.id, role: user.role, action: "order.create", entityType: "order", entityId: created.id, before: null, after: created }, tx);
          if (priced.coupon) await writeAudit(request, { userId: user.id, role: user.role, action: "coupon.redeem", entityType: "coupon", entityId: priced.coupon.id, after: { code: priced.coupon.code, orderId: created.id } }, tx);
          return created;
        }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
        break;
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002" && input.couponCode) throw new Error("COUPON_USED");
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034" && attempt < 2) continue;
        throw error;
      }
    }
    if (!order) throw new Error("CONFLICT");
    try {
      await sendPushToUsers(await staffUserIds(), orderCreatedNotice(order.id));
    } catch (error) {
      console.error("[checkout] Failed to send staff push notification:", error);
    }
// Send admin notification
const adminEmail = process.env.ADMIN_EMAIL;
if (adminEmail) {
  try {
    const orderWithItems = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      include: { items: true },
    });
    const { html, text } = newOrderAdminEmailContent(order.id, {
      buyerName: orderWithItems.buyerName,
      buyerEmail: orderWithItems.buyerEmail,
      items: orderWithItems.items.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        deliveryDays: item.deliveryDays,
      })),
      subtotal: Number(orderWithItems.subtotal),
      discount: Number(orderWithItems.discount),
      total: Number(orderWithItems.total),
      currency: orderWithItems.currency,
      requirements: orderWithItems.requirements,
      createdAt: orderWithItems.createdAt,
    }, `${process.env.APP_URL}/dashboard/orders/${order.id}`);
    await sendEmail(adminEmail, `New Order ${order.id}`, html, text);
  } catch (error) {
    console.error("[checkout] Failed to send admin notification:", error);
  }
}
    return Response.json({ order: { id: order.id, status: order.status, total: order.total.toString(), currency: order.currency } }, { status: 201 });
  } catch (error) { return apiError(error); }
}
