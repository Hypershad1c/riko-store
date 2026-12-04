import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

const schema = z.object({ name: z.string().trim().min(2).max(80), description: z.string().trim().max(500).optional().nullable() });
type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    const input = schema.parse(await request.json());
    const before = await prisma.category.findUnique({ where: { id } });
    if (!before) throw new Error("NOT_FOUND");
    const category = await prisma.category.update({ where: { id }, data: input });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "category.update", entityType: "category", entityId: id, before, after: category });
    return Response.json({ category });
  } catch (error) { return apiError(error); }
}

export async function DELETE(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    const before = await prisma.category.findUnique({ where: { id } });
    if (!before) throw new Error("NOT_FOUND");
    if (before.deletedAt) throw new Error("CONFLICT");
    const category = await prisma.category.update({ where: { id }, data: { deletedAt: new Date() } });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "category.delete", entityType: "category", entityId: id, before, after: category });
    return Response.json({ category });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    const { restore } = z.object({ restore: z.literal(true) }).parse(await request.json());
    const before = await prisma.category.findUnique({ where: { id } });
    if (!before) throw new Error("NOT_FOUND");
    if (!before.deletedAt) throw new Error("CONFLICT");
    const category = await prisma.category.update({ where: { id }, data: { deletedAt: null } });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "category.restore", entityType: "category", entityId: id, before, after: category });
    return Response.json({ category, restored: restore });
  } catch (error) { return apiError(error); }
}
