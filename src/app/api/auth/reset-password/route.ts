import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { assertSameOrigin, hashToken } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const { token, password } = z.object({ token: z.string().min(20).max(200), password: z.string().min(12).max(128) }).parse(await request.json());
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
    if (!record || record.expiresAt <= new Date()) return Response.json({ error: "This reset link is invalid or expired." }, { status: 400 });
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
      prisma.session.deleteMany({ where: { userId: record.userId } }),
    ]);
    await writeAudit(request, { userId: record.userId, role: record.user.role, action: "auth.password.reset.complete", entityType: "user", entityId: record.userId });
    return Response.json({ message: "Password updated. You can now sign in." });
  } catch (error) { return apiError(error); }
}
