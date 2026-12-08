const fs = require('fs');
const content = \import { Prisma, PrismaClient, Role, OrderStatus } from \"@prisma/client\";
import bcrypt from \"bcryptjs\";

const prisma = new PrismaClient();

async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

async function createUser(
  email: string,
  name: string,
  password: string,
  role: Role,
  verified = true
) {
  const passwordHash = await hashPassword(password);
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name,
      passwordHash,
      role,
      emailVerifiedAt: verified ? new Date() : null,
    },
  });
}

async function createCategory(name: string, slug: string, description?: string) {
  return prisma.category.upsert({
    where: { slug },
    update: {},
    create: { name, slug, description },
  });
}

async function createProduct(
  name: string,
  slug: string,
  description: string,
  price: number,
  deliveryDays: number,
  categoryId: string,
  visible = true
) {
  return prisma.product.upsert({
    where: { slug },
    update: {},
    create: {
      name,
      slug,
      description,
      price: new Prisma.Decimal(price),
      deliveryDays,
      visible,
      categoryId,
    },
  });
}

async function createOrder(
  buyerId: string | null,
  buyerEmail: string,
  buyerName: string | null,
  items: { productId: string; productName: string; unitPrice: number; quantity: number; deliveryDays: number }[],
  status: OrderStatus,
  paid: boolean,
  requirements?: string,
  couponCode?: string
) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = new Prisma.Decimal(0);
  const total = new Prisma.Decimal(subtotal).minus(discount);

  return prisma.order.create({
    data: {
      buyerId,
      buyerEmail,
      buyerName,
      status,
      paid,
      subtotal: new Prisma.Decimal(subtotal),
      discount,
      total,
      currency: \"USD\",
      requirements,
      couponCode,
      items: {
        create: items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          unitPrice: new Prisma.Decimal(item.unitPrice),
          quantity: item.quantity,
          deliveryDays: item.deliveryDays,
        })),
      },
    },
  });
}

async function createOrderMessage(orderId: string, senderId: string | null, body: string) {
  return prisma.orderMessage.create({
    data: { orderId, senderId, body },
  });
}

async function createReview(userId: string, productId: string, orderItemId: string, rating: number, body?: string) {
  return prisma.review.upsert({
    where: { orderItemId },
    update: {},
    create: { userId, productId, orderItemId, rating, body },
  });
}

async function createCoupon(
  code: string,
  discountType: \"PERCENTAGE\" | \"FIXED\",
  value: number,
  scope: \"PRODUCT\" | \"CATEGORY\" | \"CART\" = \"CART\",
  productId?: string,
  categoryId?: string,
  expiresAt?: Date,
  maxUses?: number,
  onePerClient = false
) {
  return prisma.coupon.upsert({
    where: { code },
    update: {},
    create: {
      code,
      discountType,
      value: new Prisma.Decimal(value),
      scope,
      productId,
      categoryId,
      expiresAt,
      maxUses,
      onePerClient,
      active: true,
    },
  });
}

async function main() {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error(\"Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD (at least 12 characters) before seeding.\");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true } });
  if (existing && existing.role !== Role.SUPERADMIN) {
    throw new Error(\Refusing to promote an existing \ account. Choose an unused SUPERADMIN_EMAIL.\);
  }
  if (!existing) {
    const user = await prisma.user.create({ data: {
      email,
      name: process.env.SUPERADMIN_NAME?.trim() || \"Store Owner\",
      passwordHash,
      role: Role.SUPERADMIN,
      emailVerifiedAt: new Date(),
    } });
    await prisma.auditLog.create({
      data: { userId: user.id, role: user.role, action: \"seed.superadmin.create\", entityType: \"user\", entityId: user.id, before: Prisma.JsonNull, after: { email }, ipAddress: \"seed\", userAgent: \"prisma-seed\" },
    });
  }
  await prisma.storeSettings.upsert({ where: { id: \"store\" }, update: {}, create: { id: \"store\" } });
  console.info(\Superadmin is ready: \\);

  // Only run staging seed if explicitly enabled
  if (process.env.SEED_STAGING !== \"true\") {
    console.info(\"Skipping staging seed (set SEED_STAGING=true to enable)\");
    return;
  }

  console.info(\"🌱 Seeding staging environment...\");

  // ===== Create Categories =====
  const designCategory = await createCategory(\"Design\", \"design\", \"Visual and graphic design services\");
  const devCategory = await createCategory(\"Development\", \"development\", \"Web and software development services\");
  const writingCategory = await createCategory(\"Writing\", \"writing\", \"Content and copywriting services\");
  const marketingCategory = await createCategory(\"Marketing\", \"marketing\", \"Digital marketing services\");

  console.info(\"✅ Categories created\");

  // ===== Create Products =====
  const logoDesign = await createProduct(
    \"Custom Logo Design\",
    \"custom-logo-design\",
    \"Professional logo design with 3 concepts and unlimited revisions\",
    299,
    5,
    designCategory.id
  );

  const brandIdentity = await createProduct(
    \"Complete Brand Identity Package\",
    \"brand-identity-package\",
    \"Full brand identity including logo, color palette, typography, and brand guidelines\",
    799,
    10,
    designCategory.id
  );

  const landingPage = await createProduct(
    \"Landing Page Development\",
    \"landing-page-development\",
    \"Responsive landing page with modern design and optimized performance\",
    599,
    7,
    devCategory.id
  );

  const apiDevelopment = await createProduct(
    \"REST API Development\",
    \"rest-api-development\",
    \"Well-documented REST API with authentication, validation, and tests\",
    1199,
    14,
    devCategory.id
  );

  const blogWriting = await createProduct(
    \"Blog Article Writing (4 articles)\",
    \"blog-article-writing\",
    \"4 SEO-optimized blog articles (1500 words each) with research\",
    399,
    7,
    writingCategory.id
  );

  const seoAudit = await createProduct(
    \"Technical SEO Audit\",
    \"technical-seo-audit\",
    \"Comprehensive technical SEO audit with prioritized action items\",
    499,
    5,
    marketingCategory.id
  );

  console.info(\"✅ Products created\");

  // ===== Create Users =====
  const admin = await createUser(\"admin@staging.test\", \"Staging Admin\", \"StagingPass123!\", Role.ADMIN);
  const seller = await createUser(\"seller@staging.test\", \"Staging Seller\", \"StagingPass123!\", Role.SELLER);
  const client = await createUser(\"client@staging.test\", \"Staging Client\", \"StagingPass123!\", Role.CLIENT);
  const client2 = await createUser(\"client2@staging.test\", \"Another Client\", \"StagingPass123!\", Role.CLIENT);

  console.info(\"✅ Users created\");

  // ===== Create Orders - One for each status and payment state =====
  // Order 1: NOT_CONFIRMED, unpaid
  const order1 = await createOrder(
    client.id,
    client.email,
    client.name,
    [{ productId: logoDesign.id, productName: logoDesign.name, unitPrice: 299, quantity: 1, deliveryDays: 5 }],
    OrderStatus.NOT_CONFIRMED,
    false,
    \"Need a modern, minimalist logo for a tech startup\"
  );

  // Order 2: NOT_CONFIRMED, paid
  const order2 = await createOrder(
    client2.id,
    client2.email,
    client2.name,
    [{ productId: brandIdentity.id, productName: brandIdentity.name, unitPrice: 799, quantity: 1, deliveryDays: 10 }],
    OrderStatus.NOT_CONFIRMED,
    true,
    \"Full brand identity for a coffee shop\"
  );

  // Order 3: CONFIRMED, unpaid
  const order3 = await createOrder(
    client.id,
    client.email,
    client.name,
    [{ productId: landingPage.id, productName: landingPage.name, unitPrice: 599, quantity: 1, deliveryDays: 7 }],
    OrderStatus.CONFIRMED,
    false,
    \"Landing page for SaaS product launch\"
  );

  // Order 4: CONFIRMED, paid
  const order4 = await createOrder(
    client2.id,
    client2.email,
    client2.name,
    [{ productId: apiDevelopment.id, productName: apiDevelopment.name, unitPrice: 1199, quantity: 1, deliveryDays: 14 }],
    OrderStatus.CONFIRMED,
    true,
    \"REST API for mobile app backend\"
  );

  // Order 5: DELIVERED, unpaid
  const order5 = await createOrder(
    client.id,
    client.email,
    client.name,
    [{ productId: blogWriting.id, productName: blogWriting.name, unitPrice: 399, quantity: 1, deliveryDays: 7 }],
    OrderStatus.DELIVERED,
    false,
    \"Blog articles about digital marketing trends\"
  );

  // Order 6: DELIVERED, paid
  const order6 = await createOrder(
    client2.id,
    client2.email,
    client2.name,
    [{ productId: seoAudit.id, productName: seoAudit.name, unitPrice: 499, quantity: 1, deliveryDays: 5 }],
    OrderStatus.DELIVERED,
    true,
    \"Technical SEO audit for e-commerce site\"
  );

  // Order 7: REFUSE_DELIVERY, unpaid
  const order7 = await createOrder(
    client.id,
    client.email,
    client.name,
    [{ productId: logoDesign.id, productName: logoDesign.name, unitPrice: 299, quantity: 1, deliveryDays: 5 }],
    OrderStatus.REFUSE_DELIVERY,
    false,
    \"Second logo design attempt\"
  );

  // Order 8: REFUSE_DELIVERY, paid
  const order8 = await createOrder(
    client2.id,
    client2.email,
    client2.name,
    [{ productId: landingPage.id, productName: landingPage.name, unitPrice: 599, quantity: 1, deliveryDays: 7 }],
    OrderStatus.REFUSE_DELIVERY,
    true,
    \"Landing page redesign\"
  );

  // Order 9: CANCELLED, unpaid
  const order9 = await createOrder(
    client.id,
    client.email,
    client.name,
    [{ productId: apiDevelopment.id, productName: apiDevelopment.name, unitPrice: 1199, quantity: 1, deliveryDays: 14 }],
    OrderStatus.CANCELLED,
    false,
    \"Cancelled - budget constraints\"
  );

  // Order 10: CANCELLED, paid
  const order10 = await createOrder(
    client2.id,
    client2.email,
    client2.name,
    [{ productId: blogWriting.id, productName: blogWriting.name, unitPrice: 399, quantity: 1, deliveryDays: 7 }],
    OrderStatus.CANCELLED,
    true,
    \"Cancelled - changed requirements\"
  );

  // Order 11: Multiple items, CONFIRMED, paid
  const order11 = await createOrder(
    client.id,
    client.email,
    client.name,
    [
      { productId: logoDesign.id, productName: logoDesign.name, unitPrice: 299, quantity: 1, deliveryDays: 5 },
      { productId: brandIdentity.id, productName: brandIdentity.name, unitPrice: 799, quantity: 1, deliveryDays: 10 },
    ],
    OrderStatus.CONFIRMED,
    true,
    \"Logo + brand identity package\"
  );

  console.info(\"✅ Orders created across all statuses and payment states\");

  // ===== Add Order Messages =====
  await createOrderMessage(order1.id, client.id, \"Hi, I need a logo for my new tech startup. Looking for something modern and minimalist.\");
  await createOrderMessage(order1.id, seller.id, \"Thanks for the details! I'll send you 3 initial concepts within 2 days.\");
  await createOrderMessage(order3.id, client.id, \"The landing page is for a SaaS product launch next month. Need it to be conversion-optimized.\");
  await createOrderMessage(order3.id, seller.id, \"Got it! I'll focus on conversion optimization. Will share wireframes by Friday.\");
  await createOrderMessage(order5.id, client.id, \"The articles look great! Just need minor tweaks on the second one.\");
  await createOrderMessage(order5.id, seller.id, \"Happy to make those tweaks. Sending revised version shortly.\");
  await createOrderMessage(order7.id, client.id, \"The design doesn't match what we discussed. I'd like to request a revision.\");
  await createOrderMessage(order7.id, seller.id, \"I understand. Let me revise based on your feedback. Will send updated concepts.\");
  await createOrderMessage(order9.id, client.id, \"Unfortunately I need to cancel this order due to budget constraints.\");
  await createOrderMessage(order9.id, seller.id, \"No problem. I've marked this as cancelled. Let me know if you need anything in the future.\");

  console.info(\"✅ Order messages created\");

  // ===== Add Reviews (for delivered orders) =====
  const order5Items = await prisma.orderItem.findMany({ where: { orderId: order5.id } });
  const order6Items = await prisma.orderItem.findMany({ where: { orderId: order6.id } });

  if (order5Items.length > 0) {
    await createReview(client.id, order5Items[0].productId!, order5Items[0].id, 5, \"Excellent work! Articles were well-researched and delivered on time.\");
  }
  if (order6Items.length > 0) {
    await createReview(client2.id, order6Items[0].productId!, order6Items[0].id, 4, \"Thorough audit with clear action items. Very helpful!\");
  }

  console.info(\"✅ Reviews created\");

  // ===== Create Coupons =====
  await createCoupon(\"WELCOME10\", \"PERCENTAGE\", 10, \"CART\", undefined, undefined, new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
  await createCoupon(\"SAVE50\", \"FIXED\", 50, \"CART\", undefined, undefined, new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), 100);
  await createCoupon(\"DESIGN20\", \"PERCENTAGE\", 20, \"CATEGORY\", undefined, designCategory.id, new Date(Date.now() + 90 * 24 * 60 * 60 * 1000));
  await createCoupon(\"DEV100\", \"FIXED\", 100, \"PRODUCT\", apiDevelopment.id, undefined, new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 10, true);

  console.info(\"✅ Coupons created\");

  console.info(\"🎉 Staging seed complete!\");
  console.info(\"\");
  console.info(\"Test accounts:\");
  console.info(\"  Admin:    admin@staging.test / StagingPass123!\");
  console.info(\"  Seller:   seller@staging.test / StagingPass123!\");
  console.info(\"  Client:   client@staging.test / StagingPass123!\");
  console.info(\"  Client 2: client2@staging.test / StagingPass123!\");
  console.info(\"\");
  console.info(\"Orders created:\");
  console.info(\  \ - NOT_CONFIRMED, unpaid\);
  console.info(\  \ - NOT_CONFIRMED, paid\);
  console.info(\  \ - CONFIRMED, unpaid\);
  console.info(\  \ - CONFIRMED, paid\);
  console.info(\  \ - DELIVERED, unpaid\);
  console.info(\  \ - DELIVERED, paid\);
  console.info(\  \ - REFUSE_DELIVERY, unpaid\);
  console.info(\  \ - REFUSE_DELIVERY, paid\);
  console.info(\  \ - CANCELLED, unpaid\);
  console.info(\  \ - CANCELLED, paid\);
  console.info(\  \ - CONFIRMED, paid (multiple items)\);
}

main().finally(() => prisma.\());
\;
fs.writeFileSync('prisma/seed.ts', content);
console.log('seed.ts written successfully');
