import { currentUser, destroySession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { apiError } from "@/lib/http";
import { assertSameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await currentUser();
    await destroySession();
    await writeAudit(request, { userId: user?.id, role: user?.role, action: "auth.logout", entityType: "user", entityId: user?.id });
    return Response.json({ message: "Signed out." });
  } catch (error) { return apiError(error); }
}
