import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UserManager } from "@/components/dashboard/user-manager";
import { getDictionary, getLocale } from "@/i18n/config";

export default async function UsersPage() {
  const actor = await currentUser();
  if (!actor) redirect("/login");
  if (!hasRole(actor, Role.ADMIN)) redirect("/dashboard");
  const [users, locale] = await Promise.all([
    prisma.user.findMany({ select: { id: true, email: true, name: true, role: true, emailVerifiedAt: true, disabledAt: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 500 }),
    getLocale(),
  ]);
  const t = getDictionary(locale);
  return <UserManager 
    initial={users.map((user) => ({ ...user, status: user.disabledAt ? "DISABLED" : user.emailVerifiedAt ? "ACTIVE" : "UNVERIFIED", createdAt: user.createdAt.toISOString() }))} 
    actorId={actor.id}
    actorRole={actor.role} 
    dictionary={t} 
  />;
}
