import { Role } from "@prisma/client";
import { z } from "zod";
import { hasRole, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";
import { writeAudit } from "@/lib/audit";
import { sendPushToUsers, staffMessageNotice, staffUserIds, supportReplyNotice } from "@/lib/push";

async function authorizedOrder(orderId: string, user: Awaited<ReturnType<typeof requireUser>>) {
  if (user.role !== Role.CLIENT && !hasRole(user, Role.SELLER)) throw new Error("FORBIDDEN");
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { id: true, buyerId: true } });
  if (!order) throw new Error("NOT_FOUND");
  if (user.role === Role.CLIENT && order.buyerId !== user.id) throw new Error("FORBIDDEN");
  return order;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(); const { id } = await params;
    await authorizedOrder(id, user);
    const messages = await prisma.orderMessage.findMany({ where: { orderId: id }, orderBy: { createdAt: "asc" }, include: { sender: { select: { id: true, name: true, role: true } } } });
    return Response.json({ messages: messages.map(({ id: messageId, body, createdAt, sender }) => ({ id: messageId, body, createdAt, senderName: sender?.name || (sender?.role === Role.CLIENT ? "Customer" : "Staff"), senderRole: sender?.role ?? null, mine: sender?.id === user.id })) });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await requireUser(); const { id } = await params;
    const order = await authorizedOrder(id, user);
    const { body } = z.object({ body: z.string().trim().min(1).max(4000) }).parse(await request.json());
    const message = await prisma.$transaction(async (tx) => {
      const created = await tx.orderMessage.create({ data: { orderId: id, senderId: user.id, body }, include: { sender: { select: { id: true, name: true, role: true } } } });
      await writeAudit(request, { userId: user.id, role: user.role, action: "order.message.create", entityType: "order-message", entityId: created.id, after: { orderId: id, body } }, tx);
      return created;
    });
    try {
      if (user.role === Role.CLIENT) {
        await sendPushToUsers(await staffUserIds(), staffMessageNotice(id));
      } else if (order.buyerId) {
        await sendPushToUsers([order.buyerId], supportReplyNotice(id));
      }
    } catch (error) {
      console.error("Order message push notification could not be sent", error);
    }
    return Response.json({ message: { id: message.id, body: message.body, createdAt: message.createdAt, senderName: message.sender?.name || "Team member", senderRole: message.sender?.role ?? null, mine: true } }, { status: 201 });
  } catch (error) { return apiError(error); }
}
