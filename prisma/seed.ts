import { Prisma, PrismaClient, Role, OrderStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DAY_MS = 24 * 60 * 60 * 1000;
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY_MS);
const hashPassword = (password: string) => bcrypt.hash(password, 12);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function createUser(email: string, name: string, password: string, role: Role, verified = true) {
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name,
      passwordHash: await hashPassword(password),
      role,
      emailVerifiedAt: verified ? new Date() : null,
    },
  });
}

function createCategory(name: string, slug: string, description?: string) {
  return prisma.category.upsert({
    where: { slug },
    update: {},
    create: { name, slug, description },
  });
}

type ProductSpec = {
  name: string;
  slug: string;
  description: string;
  price: number;
  deliveryDays: number;
};

function createProduct(spec: ProductSpec, categoryId: string, visible = true) {
  const { price, ...rest } = spec;
  return prisma.product.upsert({
    where: { slug: spec.slug },
    update: {},
    create: { ...rest, price: new Prisma.Decimal(price), visible, categoryId },
  });
}

type OrderItemInput = {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  deliveryDays: number;
};

type OrderInput = {
  buyer: { id: string; email: string; name: string | null };
  items: OrderItemInput[];
  status: OrderStatus;
  paid: boolean;
  requirements?: string;
  couponCode?: string;
};

function createOrder({ buyer, items, status, paid, requirements, couponCode }: OrderInput) {
  const subtotal = new Prisma.Decimal(items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0));
  const discount = new Prisma.Decimal(0);

  return prisma.order.create({
    data: {
      buyerId: buyer.id,
      buyerEmail: buyer.email,
      buyerName: buyer.name,
      status,
      paid,
      subtotal,
      discount,
      total: subtotal.minus(discount),
      currency: "USD",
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

function createOrderMessage(orderId: string, senderId: string | null, body: string) {
  return prisma.orderMessage.create({ data: { orderId, senderId, body } });
}

function createReview(userId: string, productId: string, orderItemId: string, rating: number, body?: string) {
  return prisma.review.upsert({
    where: { orderItemId },
    update: {},
    create: { userId, productId, orderItemId, rating, body },
  });
}

type CouponInput = {
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  value: number;
  scope?: "PRODUCT" | "CATEGORY" | "CART";
  productId?: string;
  categoryId?: string;
  expiresAt?: Date;
  maxUses?: number;
  onePerClient?: boolean;
};

function createCoupon({ code, value, scope = "CART", onePerClient = false, ...rest }: CouponInput) {
  return prisma.coupon.upsert({
    where: { code },
    update: {},
    create: { code, value: new Prisma.Decimal(value), scope, onePerClient, active: true, ...rest },
  });
}

// ---------------------------------------------------------------------------
// Seeds
// ---------------------------------------------------------------------------

async function seedSuperadmin() {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;

  if (!email || !password || password.length < 12) {
    throw new Error("Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD (at least 12 characters) before seeding.");
  }

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true },
  });

  if (existing && existing.role !== Role.SUPERADMIN) {
    throw new Error(`Refusing to promote an existing ${existing.role} account. Choose an unused SUPERADMIN_EMAIL.`);
  }

  if (!existing) {
    const user = await prisma.user.create({
      data: {
        email,
        name: process.env.SUPERADMIN_NAME?.trim() || "Store Owner",
        passwordHash: await hashPassword(password),
        role: Role.SUPERADMIN,
        emailVerifiedAt: new Date(),
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        role: user.role,
        action: "seed.superadmin.create",
        entityType: "user",
        entityId: user.id,
        before: Prisma.JsonNull,
        after: { email },
        ipAddress: "seed",
        userAgent: "prisma-seed",
      },
    });
  }

  await prisma.storeSettings.upsert({
    where: { id: "store" },
    update: {},
    create: { id: "store" },
  });

  console.info(`Superadmin is ready: ${email}`);
}

async function seedStaging() {
  console.info("🌱 Seeding staging environment...");

  // ===== Categories =====
  const design = await createCategory("Design", "design", "Visual and graphic design services");
  const dev = await createCategory("Development", "development", "Web and software development services");
  const writing = await createCategory("Writing", "writing", "Content and copywriting services");
  const marketing = await createCategory("Marketing", "marketing", "Digital marketing services");
  console.info("✅ Categories created");

  // ===== Products =====
  const specs = {
    logo: {
      name: "Custom Logo Design",
      slug: "custom-logo-design",
      description: "Professional logo design with 3 concepts and unlimited revisions",
      price: 299,
      deliveryDays: 5,
    },
    brand: {
      name: "Complete Brand Identity Package",
      slug: "brand-identity-package",
      description: "Full brand identity including logo, color palette, typography, and brand guidelines",
      price: 799,
      deliveryDays: 10,
    },
    landing: {
      name: "Landing Page Development",
      slug: "landing-page-development",
      description: "Responsive landing page with modern design and optimized performance",
      price: 599,
      deliveryDays: 7,
    },
    api: {
      name: "REST API Development",
      slug: "rest-api-development",
      description: "Well-documented REST API with authentication, validation, and tests",
      price: 1199,
      deliveryDays: 14,
    },
    blog: {
      name: "Blog Article Writing (4 articles)",
      slug: "blog-article-writing",
      description: "4 SEO-optimized blog articles (1500 words each) with research",
      price: 399,
      deliveryDays: 7,
    },
    seo: {
      name: "Technical SEO Audit",
      slug: "technical-seo-audit",
      description: "Comprehensive technical SEO audit with prioritized action items",
      price: 499,
      deliveryDays: 5,
    },
  } satisfies Record<string, ProductSpec>;

  const products = {
    logo: await createProduct(specs.logo, design.id),
    brand: await createProduct(specs.brand, design.id),
    landing: await createProduct(specs.landing, dev.id),
    api: await createProduct(specs.api, dev.id),
    blog: await createProduct(specs.blog, writing.id),
    seo: await createProduct(specs.seo, marketing.id),
  };
  console.info("✅ Products created");

  const lineItem = (key: keyof typeof specs, quantity = 1): OrderItemInput => ({
    productId: products[key].id,
    productName: specs[key].name,
    unitPrice: specs[key].price,
    quantity,
    deliveryDays: specs[key].deliveryDays,
  });

  // ===== Users =====
  const stagingPassword = "StagingPass123!";
  const accounts = [
    { email: "admin@staging.test", name: "Staging Admin", role: Role.ADMIN },
    { email: "seller@staging.test", name: "Staging Seller", role: Role.SELLER },
    { email: "client@staging.test", name: "Staging Client", role: Role.CLIENT },
    { email: "client2@staging.test", name: "Another Client", role: Role.CLIENT },
  ];
  const [, seller, client, client2] = await Promise.all(
    accounts.map((a) => createUser(a.email, a.name, stagingPassword, a.role))
  );
  console.info("✅ Users created");

  // ===== Orders: one per status/payment combination, plus a multi-item order =====
  const orderSpecs: (Omit<OrderInput, "items"> & { items: OrderItemInput[] })[] = [
    { buyer: client,  items: [lineItem("logo")],    status: OrderStatus.NOT_CONFIRMED,  paid: false, requirements: "Need a modern, minimalist logo for a tech startup" },
    { buyer: client2, items: [lineItem("brand")],   status: OrderStatus.NOT_CONFIRMED,  paid: true,  requirements: "Full brand identity for a coffee shop" },
    { buyer: client,  items: [lineItem("landing")], status: OrderStatus.CONFIRMED,      paid: false, requirements: "Landing page for SaaS product launch" },
    { buyer: client2, items: [lineItem("api")],     status: OrderStatus.CONFIRMED,      paid: true,  requirements: "REST API for mobile app backend" },
    { buyer: client,  items: [lineItem("blog")],    status: OrderStatus.DELIVERED,      paid: false, requirements: "Blog articles about digital marketing trends" },
    { buyer: client2, items: [lineItem("seo")],     status: OrderStatus.DELIVERED,      paid: true,  requirements: "Technical SEO audit for e-commerce site" },
    { buyer: client,  items: [lineItem("logo")],    status: OrderStatus.REFUSE_DELIVERY, paid: false, requirements: "Second logo design attempt" },
    { buyer: client2, items: [lineItem("landing")], status: OrderStatus.REFUSE_DELIVERY, paid: true,  requirements: "Landing page redesign" },
    { buyer: client,  items: [lineItem("api")],     status: OrderStatus.CANCELLED,      paid: false, requirements: "Cancelled - budget constraints" },
    { buyer: client2, items: [lineItem("blog")],    status: OrderStatus.CANCELLED,      paid: true,  requirements: "Cancelled - changed requirements" },
    { buyer: client,  items: [lineItem("logo"), lineItem("brand")], status: OrderStatus.CONFIRMED, paid: true, requirements: "Logo + brand identity package" },
  ];

  const orders: Awaited<ReturnType<typeof createOrder>>[] = [];
  for (const spec of orderSpecs) {
    orders.push(await createOrder(spec));
  }
  const order = (n: number) => orders[n - 1]; // 1-based, matches the log output
  console.info("✅ Orders created across all statuses and payment states");

  // ===== Order messages =====
  const messages: [number, string, string][] = [
    [1, client.id, "Hi, I need a logo for my new tech startup. Looking for something modern and minimalist."],
    [1, seller.id, "Thanks for the details! I'll send you 3 initial concepts within 2 days."],
    [3, client.id, "The landing page is for a SaaS product launch next month. Need it to be conversion-optimized."],
    [3, seller.id, "Got it! I'll focus on conversion optimization. Will share wireframes by Friday."],
    [5, client.id, "The articles look great! Just need minor tweaks on the second one."],
    [5, seller.id, "Happy to make those tweaks. Sending revised version shortly."],
    [7, client.id, "The design doesn't match what we discussed. I'd like to request a revision."],
    [7, seller.id, "I understand. Let me revise based on your feedback. Will send updated concepts."],
    [9, client.id, "Unfortunately I need to cancel this order due to budget constraints."],
    [9, seller.id, "No problem. I've marked this as cancelled. Let me know if you need anything in the future."],
  ];
  for (const [n, senderId, body] of messages) {
    await createOrderMessage(order(n).id, senderId, body);
  }
  console.info("✅ Order messages created");

  // ===== Reviews (delivered orders only) =====
  const reviews: [number, string, number, string][] = [
    [5, client.id, 5, "Excellent work! Articles were well-researched and delivered on time."],
    [6, client2.id, 4, "Thorough audit with clear action items. Very helpful!"],
  ];
  for (const [n, userId, rating, body] of reviews) {
    const [item] = await prisma.orderItem.findMany({ where: { orderId: order(n).id } });
    if (item?.productId) {
      await createReview(userId, item.productId, item.id, rating, body);
    }
  }
  console.info("✅ Reviews created");

  // ===== Coupons =====
  await createCoupon({ code: "WELCOME10", discountType: "PERCENTAGE", value: 10, expiresAt: daysFromNow(30) });
  await createCoupon({ code: "SAVE50", discountType: "FIXED", value: 50, expiresAt: daysFromNow(60), maxUses: 100 });
  await createCoupon({
    code: "DESIGN20",
    discountType: "PERCENTAGE",
    value: 20,
    scope: "CATEGORY",
    categoryId: design.id,
    expiresAt: daysFromNow(90),
  });
  await createCoupon({
    code: "DEV100",
    discountType: "FIXED",
    value: 100,
    scope: "PRODUCT",
    productId: products.api.id,
    expiresAt: daysFromNow(30),
    maxUses: 10,
    onePerClient: true,
  });
  console.info("✅ Coupons created");

  // ===== Summary =====
  console.info("🎉 Staging seed complete!\n");
  console.info("Test accounts:");
  for (const a of accounts) {
    console.info(`  ${a.role.padEnd(8)} ${a.email} / ${stagingPassword}`);
  }
  console.info("\nOrders created:");
  orders.forEach((o, i) => {
    const multi = orderSpecs[i].items.length > 1 ? " (multiple items)" : "";
    console.info(`  ${o.id} - ${o.status}, ${o.paid ? "paid" : "unpaid"}${multi}`);
  });
}

async function main() {
  await seedSuperadmin();

  // Only run the staging seed when explicitly enabled
  if (process.env.SEED_STAGING !== "true") {
    console.info("Skipping staging seed (set SEED_STAGING=true to enable)");
    return;
  }

  await seedStaging();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());