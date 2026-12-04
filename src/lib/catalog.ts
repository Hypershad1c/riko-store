import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { databaseIsConfigured } from "@/lib/database";

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { position: "asc" as const }, take: 8 },
};

export async function visibleProducts(where: Prisma.ProductWhereInput = {}, take = 48, sort: "featured" | "price-asc" | "price-desc" = "featured") {
  if (!databaseIsConfigured()) return [];
  try {
    return await prisma.product.findMany({
      where: { visible: true, deletedAt: null, category: { deletedAt: null }, ...where },
      include: productInclude,
      orderBy: sort === "price-asc" ? [{ price: "asc" }, { createdAt: "desc" }] : sort === "price-desc" ? [{ price: "desc" }, { createdAt: "desc" }] : [{ mostOrdered: "desc" }, { createdAt: "desc" }],
      take,
    });
  } catch { return []; }
}

export async function visibleCategories() {
  if (!databaseIsConfigured()) return [];
  try {
    return await prisma.category.findMany({ where: { deletedAt: null, products: { some: { visible: true, deletedAt: null } } }, orderBy: { name: "asc" }, take: 32 });
  } catch { return []; }
}

export function publicProduct<T extends { price: { toString(): string }; createdAt: Date; updatedAt: Date; deletedAt: Date | null }>(product: T) {
  return { ...product, price: product.price.toString(), createdAt: product.createdAt.toISOString(), updatedAt: product.updatedAt.toISOString(), deletedAt: product.deletedAt?.toISOString() ?? null };
}
