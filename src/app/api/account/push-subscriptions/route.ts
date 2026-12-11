import { Prisma } from "@prisma/client";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { apiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getVapidPublicKey } from "@/lib/push";
import { assertSameOrigin } from "@/lib/security";

const subscriptionSchema = z.object({
  endpoint: z.string().url().max(2048).refine((value) => new URL(value).protocol === "https:", "Push endpoint must use HTTPS."),
  keys: z.object({
    p256dh: z.string().min(40).max(200).regex(/^[A-Za-z0-9_-]+$/),
    auth: z.string().min(16).max(100).regex(/^[A-Za-z0-9_-]+$/),
  }),
});
const endpointSchema = z.object({ endpoint: z.string().url().max(2048) });

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) throw new Error("UNAUTHENTICATED");
    return Response.json({ publicKey: getVapidPublicKey() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await currentUser();
    if (!user) throw new Error("UNAUTHENTICATED");
    if (user.disabledAt) throw new Error("FORBIDDEN");
    if (!getVapidPublicKey() || !process.env.VAPID_PRIVATE_KEY || !process.env.VAPID_SUBJECT) {
      return Response.json({ error: "Push notifications are not configured on this store yet." }, { status: 503 });
    }
    const input = subscriptionSchema.parse(await request.json());
    const existing = await prisma.pushSubscription.findUnique({ where: { endpoint: input.endpoint }, select: { id: true, userId: true } });
    if (existing && existing.userId !== user.id) throw new Error("FORBIDDEN");
    const data = { p256dh: input.keys.p256dh, auth: input.keys.auth, userAgent: request.headers.get("user-agent")?.slice(0, 512) ?? null };
    if (existing) {
      await prisma.pushSubscription.update({ where: { id: existing.id }, data });
    } else {
      try {
        await prisma.pushSubscription.create({ data: { ...data, endpoint: input.endpoint, userId: user.id } });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new Error("CONFLICT");
        throw error;
      }
    }
    return Response.json({ subscribed: true }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}

export async function DELETE(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await currentUser();
    if (!user) throw new Error("UNAUTHENTICATED");
    const input = endpointSchema.parse(await request.json());
    await prisma.pushSubscription.deleteMany({ where: { userId: user.id, endpoint: input.endpoint } });
    return Response.json({ subscribed: false }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}
