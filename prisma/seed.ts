import { Prisma, PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error("Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD (at least 12 characters) before seeding.");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true } });
  if (existing && existing.role !== Role.SUPERADMIN) {
    throw new Error(`Refusing to promote an existing ${existing.role} account. Choose an unused SUPERADMIN_EMAIL.`);
  }
  if (!existing) {
    const user = await prisma.user.create({ data: {
      email,
      name: process.env.SUPERADMIN_NAME?.trim() || "Store Owner",
      passwordHash,
      role: Role.SUPERADMIN,
      emailVerifiedAt: new Date(),
    } });
    await prisma.auditLog.create({
      data: { userId: user.id, role: user.role, action: "seed.superadmin.create", entityType: "user", entityId: user.id, before: Prisma.JsonNull, after: { email }, ipAddress: "seed", userAgent: "prisma-seed" },
    });
  }
  await prisma.storeSettings.upsert({ where: { id: "store" }, update: {}, create: { id: "store" } });
  console.info(`Superadmin is ready: ${email}`);
}

main().finally(() => prisma.$disconnect());
