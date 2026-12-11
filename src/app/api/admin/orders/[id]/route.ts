import { OrderStatus, Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { orderUpdateCustomerEmailContent } from "@/lib/email";
import { orderUpdatedNotice, sendPushToUsers } from "@/lib/push";

const schema = z.object({ status: z.nativeEnum(OrderStatus).refine((s) => s !== OrderStatus.CANCELLED, "Staff cannot cancel client orders." ).optional(), paid: z.boolean().optional() }).refine((v) => v.status !== undefined || v.paid !== undefined, "Choose a status or payment update.");
const label = (value: string) => value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(Role.SELLER);
    const { id } = await params;
    const input = schema.parse(await request.json());
    const current = await prisma.order.findUnique({ where: { id }, include: { items: true } });
    if (!current) throw new Error("NOT_FOUND");
    if (current.status === OrderStatus.CANCELLED && input.status !== undefined) throw new Error("CONFLICT");
    const next = await prisma.$transaction(async (tx) => {
      const changed = await tx.order.updateMany({ where: { id, status: current.status, paid: current.paid }, data: { ...(input.status ? { status: input.status } : {}), ...(input.paid !== undefined ? { paid: input.paid } : {}) } });
      if (changed.count !== 1) throw new Error("CONFLICT");
      const updated = await tx.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
      if (input.status !== undefined && input.status !== current.status) await writeAudit(request, { userId: actor.id, role: actor.role, action: "order.status.update", entityType: "order", entityId: id, before: { status: current.status }, after: { status: updated.status } }, tx);
      if (input.paid !== undefined && input.paid !== current.paid) await writeAudit(request, { userId: actor.id, role: actor.role, action: "order.payment.update", entityType: "order", entityId: id, before: { paid: current.paid }, after: { paid: updated.paid } }, tx);
      return updated;
    });
    const statusChanged = input.status !== undefined && input.status !== current.status;
    const paidChanged = input.paid !== undefined && input.paid !== current.paid;
    if (current.buyerId && (statusChanged || paidChanged)) {
      try {
        await sendPushToUsers([current.buyerId], orderUpdatedNotice(id, { statusChanged, paidChanged, paid: next.paid }));
      } catch (error) {
        console.error("Order update push notification could not be sent", error);
      }
    }
    let emailSent = false;
    if (input.status && input.status !== current.status) {
      try {
        const { html, text } = orderUpdateCustomerEmailContent(
          current.buyerName,
          id,
          next.status,
          next.paid,
          `${process.env.APP_URL}/account/orders/${id}`
        );
        await sendEmail(current.buyerEmail, `Order ${id} status updated`, html, text);
        emailSent = true;
      } catch (error) { console.error("Order status email could not be sent", error); }
    }
    return Response.json({ order: next, emailSent });
  } catch (error) { return apiError(error); }
}
