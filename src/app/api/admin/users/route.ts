import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { apiError } from "@/lib/http";

export async function GET() {
  try {
    await requireRole(Role.ADMIN);
    const users = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true, emailVerifiedAt: true, disabledAt: true, createdAt: true },
      orderBy: { createdAt: "desc" }, take: 500,
    });
    return Response.json({ users: users.map((user) => ({ ...user, status: user.disabledAt ? "DISABLED" : user.emailVerifiedAt ? "ACTIVE" : "UNVERIFIED" })) });
  } catch (error) { return apiError(error); }
}
