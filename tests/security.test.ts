import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { Role } from "@prisma/client";
import { canChangeRole, hasRole } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";

test("role hierarchy grants only the requested minimum level", () => {
  const roles = [Role.CLIENT, Role.SELLER, Role.ADMIN, Role.SUPERADMIN];
  for (const [actualIndex, actual] of roles.entries()) {
    for (const [minimumIndex, minimum] of roles.entries()) {
      assert.equal(hasRole({ role: actual }, minimum), actualIndex >= minimumIndex, `${actual} >= ${minimum}`);
    }
  }
});

test("admins can only move existing clients and sellers between client and seller", () => {
  const ordinary = [Role.CLIENT, Role.SELLER];
  for (const current of ordinary) for (const next of ordinary) assert.equal(canChangeRole(Role.ADMIN, current, next), true);
  for (const current of [Role.ADMIN, Role.SUPERADMIN]) {
    for (const next of [Role.CLIENT, Role.SELLER, Role.ADMIN, Role.SUPERADMIN]) assert.equal(canChangeRole(Role.ADMIN, current, next), false);
  }
  for (const current of ordinary) {
    assert.equal(canChangeRole(Role.ADMIN, current, Role.ADMIN), false);
    assert.equal(canChangeRole(Role.ADMIN, current, Role.SUPERADMIN), false);
  }
});

test("only superadmins can change any role; sellers and clients cannot change roles", () => {
  const roles = [Role.CLIENT, Role.SELLER, Role.ADMIN, Role.SUPERADMIN];
  for (const current of roles) for (const next of roles) {
    assert.equal(canChangeRole(Role.SUPERADMIN, current, next), true);
    assert.equal(canChangeRole(Role.SELLER, current, next), false);
    assert.equal(canChangeRole(Role.CLIENT, current, next), false);
  }
});

test("audit writer appends snapshots and request metadata", async () => {
  const created: Array<Record<string, unknown>> = [];
  const db = { auditLog: { create: async ({ data }: { data: Record<string, unknown> }) => { created.push(data); return data; } } };
  const request = new Request("https://shop.test/api/change", { headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.2", "user-agent": "security-test" } });
  await writeAudit(request, { userId: "user-1", role: Role.ADMIN, action: "product.update", entityType: "product", entityId: "product-1", before: { price: "10.00" }, after: { price: "12.00" } }, db as never);
  assert.equal(created.length, 1);
  assert.deepEqual(created[0], {
    userId: "user-1", role: Role.ADMIN, action: "product.update", entityType: "product", entityId: "product-1",
    before: { price: "10.00" }, after: { price: "12.00" }, ipAddress: "203.0.113.9", userAgent: "security-test",
  });
  assert.equal(typeof db.auditLog.create, "function");
  assert.equal("update" in db.auditLog, false);
  assert.equal("delete" in db.auditLog, false);
});

test("database migration rejects updates and deletes to audit logs", async () => {
  const migration = await readFile(join(process.cwd(), "prisma", "migrations", "20261204000000_audit_append_only", "migration.sql"), "utf8");
  assert.match(migration, /BEFORE\s+UPDATE\s+OR\s+DELETE\s+ON\s+audit_logs/i);
  assert.match(migration, /RAISE EXCEPTION/i);
});
