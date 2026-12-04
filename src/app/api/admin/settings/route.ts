import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

const color = z.string().regex(/^#[\da-f]{6}$/i, "Use a six-digit hex color.");
const schema = z.object({
  storeName: z.string().trim().min(2).max(80),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a three-letter currency code."),
  primaryColor: color,
  primaryHover: color,
  darkColor: color,
  textColor: color,
  mutedColor: color,
  borderColor: color,
});

export async function GET() {
  try {
    await requireRole(Role.ADMIN);
    const settings = await prisma.storeSettings.findUnique({ where: { id: "store" } });
    return Response.json({ settings });
  } catch (error) { return apiError(error); }
}

export async function PUT(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const input = schema.parse(await request.json());
    const before = await prisma.storeSettings.findUnique({ where: { id: "store" } });
    const settings = await prisma.storeSettings.upsert({ where: { id: "store" }, create: { id: "store", ...input }, update: input });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "settings.update", entityType: "store-settings", entityId: "store", before, after: settings });
    return Response.json({ settings });
  } catch (error) { return apiError(error); }
}
