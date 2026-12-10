import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { attachAuditActors } from "@/lib/audit";
import { apiError } from "@/lib/http";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export async function GET(request: Request) {
  try {
    await requireRole(Role.SUPERADMIN);
    const query = new URL(request.url).searchParams;
    const userId = query.get("userId") || undefined;
    const action = query.get("action") || undefined;
    const from = query.get("from") || undefined;
    const to = query.get("to") || undefined;
    if (from) date.parse(from);
    if (to) date.parse(to);
    const logs = await prisma.auditLog.findMany({
      where: {
        ...(userId ? { userId } : {}),
        ...(action ? { action: { contains: action, mode: "insensitive" as const } } : {}),
        ...((from || to) ? { createdAt: { ...(from ? { gte: new Date(`${from}T00:00:00.000Z`) } : {}), ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}) } } : {}),
      },
      orderBy: { createdAt: "desc" }, take: 250,
    });
    return Response.json({ logs: await attachAuditActors(logs) });
  } catch (error) { return apiError(error); }
}
