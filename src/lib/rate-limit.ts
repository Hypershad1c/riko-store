import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requestMeta } from "@/lib/security";

export async function enforceRateLimit(request: Request, scope: string, identity: string, max = 8) {
  const { ipAddress } = requestMeta(request);
  const key = createHash("sha256").update(`${scope}:${ipAddress}:${identity.toLowerCase()}`).digest("hex");
  const now = new Date();
  const windowStart = new Date(now.getTime() - 15 * 60 * 1000);
  const [result] = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "auth_rate_limits" ("key", "count", "windowAt")
    VALUES (${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "auth_rate_limits"."windowAt" < ${windowStart} THEN 1 ELSE "auth_rate_limits"."count" + 1 END,
      "windowAt" = CASE WHEN "auth_rate_limits"."windowAt" < ${windowStart} THEN ${now} ELSE "auth_rate_limits"."windowAt" END
    RETURNING "count"
  `;
  if (result.count > max) throw new Error("RATE_LIMITED");
}
