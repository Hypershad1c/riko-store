import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

const schema = z.object({ name: z.string().trim().min(2).max(80), description: z.string().trim().max(500).optional().nullable() });
const slug = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function GET() {
  try {
    await requireRole(Role.ADMIN);
    const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
    return Response.json({ categories });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const input = schema.parse(await request.json());
    const id = crypto.randomUUID();
    const category = await prisma.category.create({ data: { ...input, slug: `${slug(input.name)}-${id.slice(0, 6)}` } });
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "category.create", entityType: "category", entityId: category.id, before: null, after: category });
    return Response.json({ category }, { status: 201 });
  } catch (error) { return apiError(error); }
}
