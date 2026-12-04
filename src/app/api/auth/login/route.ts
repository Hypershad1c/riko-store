import bcrypt from "bcryptjs";
import { z } from "zod";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

const inputSchema = z.object({ email: z.string().email().max(254).transform((value) => value.trim().toLowerCase()), password: z.string().min(1).max(128) });

export async function POST(request: Request) {
  let email = "unknown";
  let actor: { id: string; role: Role } | null = null;
  try {
    assertSameOrigin(request);
    const input = inputSchema.parse(await request.json());
    email = input.email;
    await enforceRateLimit(request, "login", email, 8);
    const user = await prisma.user.findUnique({ where: { email } });
    actor = user ? { id: user.id, role: user.role } : null;
    if (!user || user.disabledAt || !(await bcrypt.compare(input.password, user.passwordHash))) {
      await writeAudit(request, { userId: actor?.id, role: actor?.role, action: "auth.login.failed", entityType: "user", entityId: actor?.id, after: { email } });
      return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
    }
    if (!user.emailVerifiedAt) {
      await writeAudit(request, { userId: user.id, role: user.role, action: "auth.login.unverified", entityType: "user", entityId: user.id });
      return Response.json({ error: "Verify your email before logging in." }, { status: 403 });
    }
    await createSession(user.id);
    await writeAudit(request, { userId: user.id, role: user.role, action: "auth.login", entityType: "user", entityId: user.id });
    return Response.json({ message: "Signed in." });
  } catch (error) { return apiError(error); }
}
