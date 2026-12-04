import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requestMeta } from "@/lib/security";

export async function enforceRateLimit(request: Request, scope: string, identity: string, max = 8) {
  const { ipAddress } = requestMeta(request);
  const now = new Date();
  const windowStart = new Date(now.getTime() - 15 * 60 * 1000);
  const increment = async (key: string) => {
    const [result] = await prisma.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "auth_rate_limits" ("key", "count", "windowAt")
      VALUES (${key}, 1, ${now})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "auth_rate_limits"."windowAt" < ${windowStart} THEN 1 ELSE "auth_rate_limits"."count" + 1 END,
        "windowAt" = CASE WHEN "auth_rate_limits"."windowAt" < ${windowStart} THEN ${now} ELSE "auth_rate_limits"."windowAt" END
      RETURNING "count"
    `;
    return result.count;
  };
  const keyFor = (value: string) => createHash("sha256").update(`${scope}:${value.toLowerCase()}`).digest("hex");
  const identityCount = await increment(keyFor(`${ipAddress}:${identity}`));
  const ipCount = ipAddress === "unknown" ? 0 : await increment(keyFor(`ip:${ipAddress}`));
  if (identityCount > max || ipCount > max * 5) throw new Error("RATE_LIMITED");
}
