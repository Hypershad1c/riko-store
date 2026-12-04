import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await requireRole(Role.CLIENT);
    const { id } = await params;
    const order = await prisma.order.findFirst({ where: { id, buyerId: user.id }, include: { items: { include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 } } } } } } });
    if (!order) throw new Error("NOT_FOUND");
    // Recheck current catalog visibility and category deletion before adding historical items to a cart.
    const productIds = order.items.flatMap((item) => item.productId ? [item.productId] : []);
    const products = await prisma.product.findMany({ where: { id: { in: productIds }, visible: true, deletedAt: null, category: { deletedAt: null } }, include: { images: { orderBy: { position: "asc" }, take: 1 } } });
    const byId = new Map(products.map((product) => [product.id, product]));
    const items = order.items.flatMap((item) => { const product = item.productId ? byId.get(item.productId) : undefined; return product ? [{ productId: product.id, slug: product.slug, name: product.name, price: Number(product.price), deliveryDays: product.deliveryDays, imageUrl: product.images[0]?.secureUrl ?? null, quantity: item.quantity }] : []; });
    return Response.json({ items, unavailableCount: order.items.length - items.length });
  } catch (error) { return apiError(error); }
}
