import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Vercel's Prisma integration provides a pooled URL for application traffic.
// Keep DATABASE_URL as the direct connection used by Prisma CLI/migrations.
function runtimeDatabaseUrl() {
  const value = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;
  if (!value) return undefined;

  // Each serverless instance owns a Prisma pool. Keep the per-instance pool
  // small so bursts of function instances cannot exhaust direct DB connections.
  const url = new URL(value);
  if (url.protocol === "postgres:" || url.protocol === "postgresql:") {
    url.searchParams.set("connection_limit", process.env.PRISMA_CONNECTION_LIMIT || "1");
  }
  return url.toString();
}

const databaseUrl = runtimeDatabaseUrl();
export const prisma = globalForPrisma.prisma ?? new PrismaClient(
  databaseUrl ? { datasources: { db: { url: databaseUrl } } } : undefined,
);
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
