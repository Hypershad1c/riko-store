const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({ where: { email: "test-client@example.com" } });
  if (user) {
    console.log("User found in database:");
    console.log("  ID:", user.id);
    console.log("  Email:", user.email);
    console.log("  Name:", user.name);
    console.log("  Role:", user.role);
    console.log("  Email Verified:", user.emailVerifiedAt ? "YES" : "NO");
    console.log("  Disabled:", user.disabledAt ? "YES" : "NO");
    console.log("  Created:", user.createdAt);
  } else {
    console.log("User NOT found in database");
  }
}

main().finally(async () => { await prisma.$disconnect(); });
