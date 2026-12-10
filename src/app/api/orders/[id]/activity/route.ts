import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { attachAuditActors } from "@/lib/audit";
import { Role, OrderStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: orderId } = await params;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { buyerId: true, items: { select: { id: true } } },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isOwner = order.buyerId === user.id;
  const isSeller = hasRole(user, Role.SELLER);
  const isAdmin = hasRole(user, Role.ADMIN) || hasRole(user, Role.SUPERADMIN);

  if (!isOwner && !isSeller && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Fetch audit logs for this order
  const auditLogs = await prisma.auditLog.findMany({
    where: {
      OR: [
        { entityType: "order", entityId: orderId },
        { entityType: "orderItem", entityId: { in: order.items.map((i) => i.id) } },
      ],
    },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      before: true,
      after: true,
      userId: true,
      role: true,
      createdAt: true,
    },
  });
  const auditLogsWithActors = await attachAuditActors(auditLogs);

  // Fetch order messages
  const messages = await prisma.orderMessage.findMany({
    where: { orderId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      body: true,
      senderId: true,
      createdAt: true,
      sender: { select: { email: true, name: true } },
    },
  });

  // Fetch delivered files
  const deliveredFiles = await prisma.deliveredFile.findMany({
    where: { orderItem: { orderId } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      originalName: true,
      format: true,
      sizeBytes: true,
      createdAt: true,
      orderItemId: true,
    },
  });

  // Fetch reviews
  const reviews = await prisma.review.findMany({
    where: { orderItem: { orderId } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      rating: true,
      body: true,
      createdAt: true,
      userId: true,
      productId: true,
      orderItemId: true,
      user: { select: { email: true, name: true } },
    },
  });

  // Combine all events into a unified timeline
  type ActivityEvent =
    | { type: "status_change"; id: string; createdAt: Date; actor: string | null; actorRole: string | null; before: string | null; after: string | null; orderStatus: OrderStatus | null }
    | { type: "payment_change"; id: string; createdAt: Date; actor: string | null; actorRole: string | null; before: boolean | null; after: boolean | null }
    | { type: "message"; id: string; createdAt: Date; sender: string | null; body: string }
    | { type: "file_upload"; id: string; createdAt: Date; fileName: string; fileFormat: string; fileSize: number; orderItemId: string }
    | { type: "review"; id: string; createdAt: Date; reviewer: string | null; rating: number; body: string | null; productId: string; orderItemId: string }
    | { type: "order_created"; id: string; createdAt: Date; total: number; currency: string; items: string[] };

  const events: ActivityEvent[] = [];

  // Add order creation event
  const orderCreated = await prisma.order.findUnique({
    where: { id: orderId },
    select: { createdAt: true, total: true, currency: true, items: { select: { productName: true } } },
  });
  if (orderCreated) {
    events.push({
      type: "order_created",
      id: `order_created_${orderId}`,
      createdAt: orderCreated.createdAt,
      total: Number(orderCreated.total),
      currency: orderCreated.currency,
      items: orderCreated.items.map((i) => i.productName),
    });
  }

  // Add audit log events
  for (const log of auditLogsWithActors) {
    const actorName = log.user?.name || log.user?.email || (log.userId ? "Deleted user" : "System");
    
    if (log.action === "order.status.update") {
      events.push({
        type: "status_change",
        id: log.id,
        createdAt: log.createdAt,
        actor: actorName,
        actorRole: log.role,
        before: (log.before as { status?: string })?.status || null,
        after: (log.after as { status?: string })?.status || null,
        orderStatus: (log.after as { status?: OrderStatus })?.status || null,
      });
    } else if (log.action === "order.payment.update") {
      events.push({
        type: "payment_change",
        id: log.id,
        createdAt: log.createdAt,
        actor: actorName,
        actorRole: log.role,
        before: (log.before as { paid?: boolean })?.paid ?? null,
        after: (log.after as { paid?: boolean })?.paid ?? null,
      });
    }
  }

  // Add messages
  for (const msg of messages) {
    const senderName = msg.sender?.name || msg.sender?.email || "Unknown";
    events.push({
      type: "message",
      id: msg.id,
      createdAt: msg.createdAt,
      sender: senderName,
      body: msg.body,
    });
  }

  // Add file uploads
  for (const file of deliveredFiles) {
    events.push({
      type: "file_upload",
      id: file.id,
      createdAt: file.createdAt,
      fileName: file.originalName,
      fileFormat: file.format,
      fileSize: file.sizeBytes,
      orderItemId: file.orderItemId,
    });
  }

  // Add reviews
  for (const review of reviews) {
    const reviewerName = review.user?.name || review.user?.email || "Anonymous";
    events.push({
      type: "review",
      id: review.id,
      createdAt: review.createdAt,
      reviewer: reviewerName,
      rating: review.rating,
      body: review.body,
      productId: review.productId,
      orderItemId: review.orderItemId,
    });
  }

  // Sort all events chronologically
  events.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return NextResponse.json({ events });

}
