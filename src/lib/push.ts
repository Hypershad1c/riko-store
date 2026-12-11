import { Role } from "@prisma/client";
import { sendNotification, setVapidDetails } from "web-push";
import { prisma } from "@/lib/prisma";

export type PushNotice = { title: string; body: string; url: string; tag?: string };

export function encodePushNotice(notice: PushNotice) {
  const url = notice.url.startsWith("/") && !notice.url.startsWith("//") ? notice.url : "/";
  return JSON.stringify({
    title: notice.title.slice(0, 80),
    body: notice.body.slice(0, 180),
    url,
    ...(notice.tag ? { tag: notice.tag.slice(0, 100) } : {}),
  });
}

export function getVapidPublicKey() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!publicKey || !process.env.VAPID_PRIVATE_KEY || !process.env.VAPID_SUBJECT) return null;
  return publicKey;
}

function configured() {
  const publicKey = getVapidPublicKey();
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return false;
  setVapidDetails(subject, publicKey, privateKey);
  return true;
}

export async function sendPushToUsers(userIds: string[], notice: PushNotice) {
  const uniqueIds = [...new Set(userIds.filter(Boolean))];
  if (!uniqueIds.length || !configured()) return { sent: 0, removed: 0 };
  const subscriptions = await prisma.pushSubscription.findMany({
    where: { userId: { in: uniqueIds } },
    select: { id: true, endpoint: true, p256dh: true, auth: true },
  });
  const payload = encodePushNotice(notice);
  const results = await Promise.allSettled(subscriptions.map(async (subscription) => {
    try {
      await sendNotification({ endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } }, payload, { TTL: 60 * 60 });
      return "sent" as const;
    } catch (error) {
      const statusCode = typeof error === "object" && error !== null && "statusCode" in error ? Number(error.statusCode) : 0;
      if (statusCode === 404 || statusCode === 410) {
        await prisma.pushSubscription.deleteMany({ where: { id: subscription.id } });
        return "removed" as const;
      }
      console.warn("Push delivery failed", { statusCode: statusCode || "unknown" });
      return "failed" as const;
    }
  }));
  return {
    sent: results.filter((result) => result.status === "fulfilled" && result.value === "sent").length,
    removed: results.filter((result) => result.status === "fulfilled" && result.value === "removed").length,
  };
}

export async function staffUserIds() {
  const staff = await prisma.user.findMany({
    where: { role: { in: [Role.SELLER, Role.ADMIN, Role.SUPERADMIN] }, disabledAt: null },
    select: { id: true },
  });
  return staff.map(({ id }) => id);
}

export function orderCreatedNotice(orderId: string): PushNotice {
  return { title: "New order received", body: "A customer placed an order. Open the dashboard to review it.", url: `/dashboard/orders/${encodeURIComponent(orderId)}`, tag: `order-created-${orderId}` };
}

export function orderUpdatedNotice(orderId: string, change: { statusChanged: boolean; paidChanged: boolean; paid: boolean }): PushNotice {
  const body = change.statusChanged && change.paidChanged
    ? `Your order status changed and payment was marked ${change.paid ? "received" : "unpaid"}.`
    : change.statusChanged
      ? "Your order status was updated. Open Riko Store to review the change."
      : `Your payment was marked ${change.paid ? "received" : "unpaid"}.`;
  return { title: "Order update", body, url: `/account/orders/${encodeURIComponent(orderId)}`, tag: `order-update-${orderId}` };
}

export function supportReplyNotice(orderId: string): PushNotice {
  return { title: "New order message", body: "The store team sent you a message about your order.", url: `/account/orders/${encodeURIComponent(orderId)}`, tag: `order-message-${orderId}` };
}

export function staffMessageNotice(orderId: string): PushNotice {
  return { title: "New customer message", body: "A customer sent a message about an order.", url: `/dashboard/orders/${encodeURIComponent(orderId)}`, tag: `staff-message-${orderId}` };
}
