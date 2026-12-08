import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.TEST_CLIENT_EMAIL || "test-client@example.com";
  const password = process.env.TEST_CLIENT_PASSWORD || "TestClient123!";
  const name = process.env.TEST_CLIENT_NAME || "Test Client";

  // Check if user already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`User ${email} already exists, updating...`);
    await prisma.user.update({
      where: { email },
      data: {
        passwordHash: await bcrypt.hash(password, 12),
        emailVerifiedAt: new Date(),
        role: Role.CLIENT,
        disabledAt: null,
      },
    });
    console.log("Updated existing test client user");
  } else {
    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: await bcrypt.hash(password, 12),
        emailVerifiedAt: new Date(),
        role: Role.CLIENT,
      },
    });
    console.log(`Created test client user: ${user.id} (${user.email})`);
  }

  console.log("\n--- Test Client Credentials ---");
  console.log(`Email: ${email}`);
  console.log(`Password: (set via TEST_CLIENT_PASSWORD env var)`);
  console.log(`Name: ${name}`);
  console.log("Role: CLIENT (verified)");
  console.log("\nUse these credentials to test client-facing flows.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
