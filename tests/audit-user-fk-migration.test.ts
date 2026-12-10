import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

test("audit actor foreign key is removed without mutating append-only audit rows", async () => {
  const migration = await readFile(
    join(process.cwd(), "prisma", "migrations", "20261210005300_detach_audit_actor_fk", "migration.sql"),
    "utf8",
  );
  assert.match(migration, /ALTER TABLE "audit_logs" DROP CONSTRAINT "audit_logs_userId_fkey"/i);
  assert.doesNotMatch(migration, /\b(?:UPDATE|DELETE)\s+(?:FROM\s+)?"?audit_logs\b/i);
});
