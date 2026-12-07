import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductManager } from "@/components/dashboard/product-manager";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function ProductsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.SELLER)) redirect("/dashboard");
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ include: { images: { orderBy: { position: "asc" } }, category: { select: { name: true } } }, orderBy: { updatedAt: "desc" } }),
    prisma.category.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const [, locale] = await Promise.all([Promise.resolve(), getLocale()]);
  const t = getDictionary(locale);
  const initialProducts = products.map((product) => ({ ...product, price: product.price.toString(), createdAt: product.createdAt.toISOString(), updatedAt: product.updatedAt.toISOString(), deletedAt: product.deletedAt?.toISOString() ?? null }));
  return <ProductManager initialProducts={initialProducts} categories={categories} actorRole={user.role} dictionary={t} locale={locale}/>;
}
