import assert from "node:assert/strict";
import test from "node:test";
import { OrderStatus } from "@prisma/client";
import { buildOrderWhere, getOrderPageWindow, isOrderStatus, rowsToCsv } from "@/lib/dashboard-quality";

test("order filters combine customer, free-text, payment, status, and inclusive date bounds", () => {
  const where = buildOrderWhere({
    q: "  ORD-1  ",
    customer: "  Ada  ",
    status: OrderStatus.DELIVERED,
    payment: "unpaid",
    from: "2026-12-01",
    to: "2026-12-03",
  });

  const freeTextClauses = where.OR as Array<{ id?: { contains?: string } }>;
  const customerClauses = where.AND as Array<{ OR?: Array<{ buyerName?: { contains?: string } }> }>;
  const createdAt = where.createdAt as { gte?: Date; lte?: Date };
  assert.equal(freeTextClauses.length, 3);
  assert.equal(customerClauses.length, 1);
  assert.equal(where.status, OrderStatus.DELIVERED);
  assert.equal(where.paid, false);
  assert.equal(createdAt.gte?.toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(createdAt.lte?.toISOString(), "2026-12-03T23:59:59.999Z");
});

test("invalid order filters are ignored and customer search is bounded", () => {
  const where = buildOrderWhere({
    q: "x".repeat(150),
    customer: ` ${"y".repeat(150)} `,
    status: "NOT_A_STATUS",
    payment: "sometimes",
    from: "not-a-date",
    to: "also-not-a-date",
  });

  assert.equal(where.status, undefined);
  assert.equal(where.paid, undefined);
  assert.equal(where.createdAt, undefined);
  const freeTextClauses = where.OR as Array<{ id?: { contains?: string } }>;
  assert.equal(freeTextClauses[0].id?.contains?.length, 100);
  const customerClause = (where.AND as Array<{ OR?: Array<{ buyerName?: { contains?: string } }> }>)[0];
  assert.ok(customerClause && "OR" in customerClause);
  const customerName = customerClause.OR?.[0];
  assert.equal(customerName?.buyerName?.contains?.length, 100);
});

test("attention filters override ordinary status/date and clamp overdue days", () => {
  const now = new Date("2026-12-08T12:00:00.000Z");
  const overdue = buildOrderWhere({ status: "DELIVERED", from: "2026-12-01", attention: "overdue", overdueDays: "999" }, now);
  assert.deepEqual(overdue.status, { in: [OrderStatus.NOT_CONFIRMED, OrderStatus.CONFIRMED] });
  const overdueDate = overdue.createdAt as { lte?: Date };
  assert.equal(overdueDate.lte?.toISOString(), "2025-12-08T12:00:00.000Z");

  const notDelivered = buildOrderWhere({ attention: "not_delivered" });
  assert.deepEqual(notDelivered.status, { in: [OrderStatus.NOT_CONFIRMED, OrderStatus.CONFIRMED] });
});

test("pagination handles invalid, empty, and out-of-range pages", () => {
  assert.deepEqual(getOrderPageWindow("0", 63), { page: 1, pageSize: 25, totalPages: 3, skip: 0, take: 25 });
  assert.deepEqual(getOrderPageWindow("999", 63), { page: 3, pageSize: 25, totalPages: 3, skip: 50, take: 25 });
  assert.deepEqual(getOrderPageWindow("nope", 0), { page: 1, pageSize: 25, totalPages: 0, skip: 0, take: 25 });
});

test("CSV serializer quotes commas, quotes, and newlines", () => {
  assert.equal(rowsToCsv([
    ["Order", "Customer", "Total"],
    ["A-1", "Doe, Jane", "12.00"],
    ["A-2", 'Say "hello"', "line 1\nline 2"],
  ]), 'Order,Customer,Total\r\nA-1,"Doe, Jane",12.00\r\nA-2,"Say ""hello""","line 1\nline 2"');
});

test("order status validation accepts known states and rejects malformed values", () => {
  for (const status of Object.values(OrderStatus)) assert.equal(isOrderStatus(status), true);
  assert.equal(isOrderStatus("delivered"), false);
  assert.equal(isOrderStatus(undefined), false);
});
