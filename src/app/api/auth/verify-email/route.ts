import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { hashToken } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

function verificationPageUrl(request: Request, params: { token?: string; error?: string }) {
  const baseUrl = process.env.APP_URL ?? new URL(request.url).origin;
  const url = new URL("/verify-email", baseUrl);
  if (params.token) url.searchParams.set("token", params.token);
  if (params.error) url.searchParams.set("error", params.error);
  return url;
}

export async function GET(request: Request) {
  try {
    const token = new URL(request.url).searchParams.get("token") ?? "";
    const record = token
      ? await prisma.verificationToken.findUnique({ where: { tokenHash: hashToken(token) }, select: { expiresAt: true } })
      : null;
    if (!record || record.expiresAt <= new Date()) {
      return Response.redirect(verificationPageUrl(request, { error: "invalid" }));
    }

    // Keep GET side-effect free: mail-security scanners often open links automatically.
    return Response.redirect(verificationPageUrl(request, { token }));
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const submittedToken = form.get("token");
    const token = typeof submittedToken === "string" ? submittedToken : "";
    const record = token
      ? await prisma.verificationToken.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } })
      : null;

    if (!record || record.expiresAt <= new Date()) {
      return Response.redirect(verificationPageUrl(request, { error: "invalid" }));
    }

    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } }),
      prisma.verificationToken.deleteMany({ where: { userId: record.userId } }),
    ]);
    await writeAudit(request, {
      userId: record.userId,
      role: record.user.role as Role,
      action: "auth.email.verified",
      entityType: "user",
      entityId: record.userId,
    });

    const baseUrl = process.env.APP_URL ?? new URL(request.url).origin;
    return Response.redirect(new URL("/login?verified=1", baseUrl));
  } catch (error) {
    return apiError(error);
  }
}
