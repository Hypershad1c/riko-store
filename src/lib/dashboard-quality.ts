import { OrderStatus, Prisma } from "@prisma/client";

export const ORDER_STATUSES = [
  OrderStatus.NOT_CONFIRMED,
  OrderStatus.CONFIRMED,
  OrderStatus.DELIVERED,
  OrderStatus.REFUSE_DELIVERY,
  OrderStatus.CANCELLED,
] as const;

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && (ORDER_STATUSES as readonly string[]).includes(value);
}

function parseDate(value?: string, endOfDay = false): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) parsed.setUTCHours(23, 59, 59, 999);
  return parsed;
}

function boundedDays(value?: string): number {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) ? Math.min(365, Math.max(1, parsed)) : 14;
}

export function buildOrderWhere(
  filters: {
    q?: string;
    customer?: string;
    status?: string;
    payment?: string;
    from?: string;
    to?: string;
    attention?: string;
    overdueDays?: string;
  },
  now = new Date(),
): Prisma.OrderWhereInput {
  const where: Prisma.OrderWhereInput = {};
  const andConditions: Prisma.OrderWhereInput[] = [];
  const q = filters.q?.trim().slice(0, 100);
  const customer = filters.customer?.trim().slice(0, 100);

  if (q) {
    where.OR = [
      { id: { contains: q, mode: "insensitive" } },
      { buyerName: { contains: q, mode: "insensitive" } },
      { buyerEmail: { contains: q, mode: "insensitive" } },
      { items: { some: { productName: { contains: q, mode: "insensitive" } } } },
    ];
  }
  if (customer) {
    andConditions.push({ OR: [
      { buyerName: { contains: customer, mode: "insensitive" } },
      { buyerEmail: { contains: customer, mode: "insensitive" } },
    ] });
  }
  if (isOrderStatus(filters.status)) where.status = filters.status;
  if (filters.payment === "paid") where.paid = true;
  if (filters.payment === "unpaid") where.paid = false;

  const from = parseDate(filters.from);
  const to = parseDate(filters.to, true);
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: from } : {}),
      ...(to ? { lte: to } : {}),
    };
  }

  if (filters.attention === "needs_confirmation") {
    andConditions.push({ status: OrderStatus.NOT_CONFIRMED });
  } else if (filters.attention === "not_delivered") {
    andConditions.push({ status: { in: [OrderStatus.NOT_CONFIRMED, OrderStatus.CONFIRMED] } });
  } else if (filters.attention === "overdue") {
    const overdueDate = new Date(now.getTime() - boundedDays(filters.overdueDays) * 24 * 60 * 60 * 1000);
    andConditions.push(
      { createdAt: { lte: overdueDate } },
      { status: { in: [OrderStatus.NOT_CONFIRMED, OrderStatus.CONFIRMED] } },
    );
  }

  if (andConditions.length > 0) where.AND = andConditions;

  return where;
}

export function getOrderPageWindow(pageValue: string | undefined, totalCount: number, pageSize = 25) {
  const safePageSize = Number.isInteger(pageSize) && pageSize > 0 ? pageSize : 25;
  const totalPages = Math.ceil(Math.max(0, totalCount) / safePageSize);
  const requested = Number.parseInt(pageValue || "1", 10);
  const validRequested = Number.isFinite(requested) && requested > 0 ? requested : 1;
  const page = totalPages > 0 ? Math.min(validRequested, totalPages) : 1;
  return { page, pageSize: safePageSize, totalPages, skip: (page - 1) * safePageSize, take: safePageSize };
}

export function rowsToCsv(rows: readonly (readonly unknown[])[]): string {
  return rows.map((row) => row.map((value) => {
    const cell = value == null ? "" : String(value);
    return /[",\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell;
  }).join(",")).join("\r\n");
}
