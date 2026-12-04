import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { reverseSellerAction, reverseSellerImageUpload } from "@/lib/reversal";
import { z } from "zod";

type Context = { params: Promise<{ id: string }> };
export async function POST(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.ADMIN);
    const { id } = await context.params;
    z.object({ confirm: z.literal(true) }).parse(await request.json());
    const log = await prisma.auditLog.findUnique({ where: { id } });
    if (!log) throw new Error("NOT_FOUND");
    const result = log.action === "product.image.upload"
      ? await reverseSellerImageUpload(request, actor, log)
      : await reverseSellerAction(request, actor, log);
    return Response.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "Cloudinary is not configured.") return Response.json({ error: "Cloudinary must be configured to reverse this image upload." }, { status: 503 });
    return apiError(error);
  }
}
