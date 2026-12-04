import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/auth";
import { quoteCart, cartInputSchema } from "@/lib/checkout";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await currentUser();
    if (!user) throw new Error("UNAUTHENTICATED");
    if (user.role !== Role.CLIENT) throw new Error("FORBIDDEN");
    const input = cartInputSchema.parse(await request.json());
    const { quote } = await quoteCart(prisma, user.id, input);
    return Response.json({ quote });
  } catch (error) { return apiError(error); }
}
