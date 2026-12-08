const fs = require("fs");
const path = "src/app/dashboard/orders/page.tsx";
let content = fs.readFileSync(path, "utf8");

// Fix the Promise.all destructuring
const oldCode = `  // Fetch alert counts for the dashboard
  const [alertCounts] = await Promise.all([
    prisma.order.groupBy({
      by: ['status'],
      where: { status: { in: ['NOT_CONFIRMED', 'CONFIRMED'] } },
      _count: { status: true },
    }),
    prisma.order.count({
      where: {
        status: { in: ['NOT_CONFIRMED', 'CONFIRMED'] },
        createdAt: { lte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  const needsConfirmationCount = alertCounts.find(a => a.status === 'NOT_CONFIRMED')?._count.status || 0;
  const confirmedCount = alertCounts.find(a => a.status === 'CONFIRMED')?._count.status || 0;
  const notDeliveredCount = needsConfirmationCount + confirmedCount;
  const overdueCount = alertCounts[1] || 0;`;

const newCode = `  // Fetch alert counts for the dashboard
  const [statusCounts, overdueCount] = await Promise.all([
    prisma.order.groupBy({
      by: ['status'],
      where: { status: { in: ['NOT_CONFIRMED', 'CONFIRMED'] } },
      _count: { status: true },
    }),
    prisma.order.count({
      where: {
        status: { in: ['NOT_CONFIRMED', 'CONFIRMED'] },
        createdAt: { lte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  const needsConfirmationCount = statusCounts.find(a => a.status === 'NOT_CONFIRMED')?._count.status || 0;
  const confirmedCount = statusCounts.find(a => a.status === 'CONFIRMED')?._count.status || 0;
  const notDeliveredCount = needsConfirmationCount + confirmedCount;`;

content = content.replace(oldCode, newCode);

fs.writeFileSync(path, content);
console.log("Fixed");
