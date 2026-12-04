import { cookies } from "next/headers";
import { Role, User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashSessionToken, randomToken } from "@/lib/security";
import { databaseIsConfigured } from "@/lib/database";

const COOKIE = "digital_service_session";
const SESSION_DAYS = 14;
const production = process.env.NODE_ENV === "production";

export async function createSession(userId: string) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.create({ data: { tokenHash: hashSessionToken(token), userId, expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: production,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<Omit<User, "passwordHash"> | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  if (!databaseIsConfigured()) return null;
  try {
    const session = await prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { user: { omit: { passwordHash: true } } },
    });
    if (!session || session.expiresAt <= new Date() || session.user.disabledAt) {
      if (session) await prisma.session.delete({ where: { id: session.id } });
      return null;
    }
    return session.user;
  } catch {
    return null;
  }
}

const rank: Record<Role, number> = { CLIENT: 0, SELLER: 1, ADMIN: 2, SUPERADMIN: 3 };
export function hasRole(user: Pick<User, "role">, minimum: Role) {
  return rank[user.role] >= rank[minimum];
}

export function canChangeRole(actorRole: Role, targetCurrentRole: Role, targetNewRole: Role) {
  if (actorRole === Role.SUPERADMIN) return true;
  if (actorRole !== Role.ADMIN) return false;
  const ordinaryRoles: Role[] = [Role.CLIENT, Role.SELLER];
  return ordinaryRoles.includes(targetCurrentRole) && ordinaryRoles.includes(targetNewRole);
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}

export async function requireRole(minimum: Role) {
  const user = await requireUser();
  if (!hasRole(user, minimum)) throw new Error("FORBIDDEN");
  return user;
}
