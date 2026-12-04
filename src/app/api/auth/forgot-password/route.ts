import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { actionLink, sendEmail } from "@/lib/email";
import { apiError } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, hashToken, randomToken } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const { email } = z.object({ email: z.string().email().max(254).transform((value) => value.trim().toLowerCase()) }).parse(await request.json());
    await enforceRateLimit(request, "password-reset", email, 4);
    const user = await prisma.user.findUnique({ where: { email } });
    await writeAudit(request, { userId: user?.id, role: user?.role, action: "auth.password.reset.request", entityType: "user", entityId: user?.id, after: { email } });
    if (user && !user.disabledAt) {
      const token = randomToken();
      await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
      await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
      await sendEmail(email, "Reset your password", `<p>Use this link within one hour to reset your password:</p><p><a href="${actionLink("/reset-password", token)}">Reset password</a></p>`);
    }
    return Response.json({ message: "If an account matches that email, a reset link has been sent." });
  } catch (error) { return apiError(error); }
}
