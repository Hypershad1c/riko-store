import type { Prisma } from "@prisma/client";

export type ProductSnapshot = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  deliveryDays: number;
  visible: boolean;
  mostOrdered: boolean;
  categoryId: string;
  deletedAt: string | null;
  images: Array<{ publicId: string; secureUrl: string; position: number }>;
};

export function productSnapshot(product: {
  id: string; name: string; slug: string; description: string; price: Prisma.Decimal;
  deliveryDays: number; visible: boolean; mostOrdered: boolean; categoryId: string;
  deletedAt: Date | null; images: Array<{ publicId: string; secureUrl: string; position: number }>;
}): ProductSnapshot {
  return {
    id: product.id, name: product.name, slug: product.slug, description: product.description,
    price: product.price.toString(), deliveryDays: product.deliveryDays, visible: product.visible,
    mostOrdered: product.mostOrdered, categoryId: product.categoryId,
    deletedAt: product.deletedAt?.toISOString() ?? null,
    images: product.images.map(({ publicId, secureUrl, position }) => ({ publicId, secureUrl, position })),
  };
}
