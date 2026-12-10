import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { actionLink, sendEmail } from "@/lib/email";
import { apiError } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { hashToken, randomToken, assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

const inputSchema = z.object({
  email: z.string().email().max(254).transform((value) => value.trim().toLowerCase()),
  password: z.string().min(12).max(128),
  name: z.string().trim().min(1).max(100),
});

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = inputSchema.parse(await request.json());
    await enforceRateLimit(request, "register", input.email, 4);

    const existing = await prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true, email: true, emailVerifiedAt: true, name: true, passwordHash: true },
    });

    // If user exists but not verified, resend verification email
    if (existing && !existing.emailVerifiedAt) {
      const token = randomToken();
      await prisma.verificationToken.create({
        data: {
          userId: existing.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
      await sendEmail(
        existing.email,
        "Verify your email",
        `<p>Welcome, ${escapeHtml(existing.name ?? "")}. Verify your email using this link:</p><p><a href="${actionLink("/api/auth/verify-email", token)}">Verify email</a></p>`
      );
      return Response.json({ message: "Account exists but is not verified. A new verification email has been sent." }, { status: 200 });
    }

    // If user exists and is verified, return error
    if (existing) {
      return Response.json({ error: "Unable to create account with those details." }, { status: 400 });
    }

    // Create new user
    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash: await bcrypt.hash(input.password, 12),
      },
    });

    const token = randomToken();
    await prisma.verificationToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    await writeAudit(request, {
      userId: user.id,
      role: user.role,
      action: "auth.register",
      entityType: "user",
      entityId: user.id,
      after: { email: user.email },
    });

    await sendEmail(
      user.email,
      "Verify your email",
      `<p>Welcome, ${escapeHtml(user.name ?? "")}. Verify your email using this link:</p><p><a href="${actionLink("/api/auth/verify-email", token)}">Verify email</a></p>`
    );

    return Response.json({ message: "Account created. Check your email for a verification link." }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"'"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}
