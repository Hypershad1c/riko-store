import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CouponManager } from "@/components/dashboard/coupon-manager";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function CouponsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.ADMIN)) redirect("/dashboard");
  const [coupons, products, categories, locale] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.category.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  return <CouponManager 
    initialCoupons={coupons.map((item) => ({ ...item, value: item.value.toString(), expiresAt: item.expiresAt?.toISOString() ?? null, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString(), deletedAt: item.deletedAt?.toISOString() ?? null }))} 
    products={products} 
    categories={categories} 
    dictionary={t} 
    locale={locale}
  />;
}
