import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/dashboard/category-manager";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function CategoriesPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.ADMIN)) redirect("/dashboard");
  const categories = await prisma.category.findMany({ orderBy: [{ deletedAt: "asc" }, { name: "asc" }] });
  const [, locale] = await Promise.all([Promise.resolve(), getLocale()]);
  const t = getDictionary(locale);
  return <CategoryManager initial={categories.map((item) => ({ ...item, createdAt: item.createdAt.toISOString(), updatedAt: item.updatedAt.toISOString(), deletedAt: item.deletedAt?.toISOString() ?? null }))} dictionary={t} locale={locale}/>;
}
