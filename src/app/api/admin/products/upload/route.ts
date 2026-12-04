import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { uploadProductImage } from "@/lib/cloudinary";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.SELLER);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
    if (!file.type.startsWith("image/") || !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      return Response.json({ error: "Use a JPG, PNG, WebP, or AVIF image." }, { status: 400 });
    }
    if (file.size === 0 || file.size > 5 * 1024 * 1024) return Response.json({ error: "Images must be smaller than 5 MB." }, { status: 400 });
    const result = await uploadProductImage(Buffer.from(await file.arrayBuffer()), file.name);
    await writeAudit(request, { userId: actor.id, role: actor.role, action: "product.image.upload", entityType: "product-image", entityId: result.publicId, after: result });
    return Response.json({ image: result }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Cloudinary is not configured.") return Response.json({ error: "Image uploads are unavailable until Cloudinary is configured." }, { status: 503 });
    return apiError(error);
  }
}
