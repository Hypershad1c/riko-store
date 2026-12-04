import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { z } from "zod";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";

const schema = z.object({ password: z.string().min(1).max(128), confirmation: z.literal("DELETE") });
export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireRole(Role.CLIENT);
    if (user.role !== Role.CLIENT) throw new Error("FORBIDDEN");
    const input = schema.parse(await request.json());
    const fullUser = await prisma.user.findUnique({ where: { id: user.id } });
    if (!fullUser || !await bcrypt.compare(input.password, fullUser.passwordHash)) return Response.json({ error: "The password is incorrect." }, { status: 400 });
    await prisma.$transaction(async (tx) => {
      const orders = await tx.order.findMany({ where: { buyerId: user.id }, select: { id: true } });
      for (const order of orders) {
        await tx.order.update({ where: { id: order.id }, data: { buyerId: null, buyerEmail: `deleted+${order.id}@privacy.invalid`, buyerName: null, requirements: null } });
      }
      await writeAudit(request, { role: Role.CLIENT, action: "account.delete", entityType: "user", entityId: user.id, before: { userId: user.id, orderCount: orders.length }, after: { anonymizedOrderCount: orders.length, accountDeleted: true } }, tx);
      await tx.user.delete({ where: { id: user.id } });
    });
    (await cookies()).delete("digital_service_session");
    return Response.json({ message: "Your account was deleted and your past orders were anonymized." });
  } catch (error) { return apiError(error); }
}
