import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { hashToken } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

export async function GET(request: Request) {
  try {
    const token = new URL(request.url).searchParams.get("token") ?? "";
    const record = await prisma.verificationToken.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
    const baseUrl = process.env.APP_URL ?? new URL(request.url).origin;
    if (!record || record.expiresAt <= new Date()) return Response.redirect(new URL("/verify-email?error=invalid", baseUrl));
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } }),
      prisma.verificationToken.deleteMany({ where: { userId: record.userId } }),
    ]);
    await writeAudit(request, { userId: record.userId, role: record.user.role as Role, action: "auth.email.verified", entityType: "user", entityId: record.userId });
    return Response.redirect(new URL("/login?verified=1", baseUrl));
  } catch (error) { return apiError(error); }
}
