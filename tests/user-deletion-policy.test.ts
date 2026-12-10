import assert from "node:assert/strict";
import test from "node:test";
import { canDeleteUser } from "../src/lib/user-deletion-policy";

const admin = { id: "admin-1", role: "ADMIN" as const };
const superadmin = { id: "superadmin-1", role: "SUPERADMIN" as const };

for (const role of ["CLIENT", "SELLER"] as const) {
  test(`admins can delete ${role.toLowerCase()} accounts`, () => {
    assert.equal(canDeleteUser(admin, { id: "user-1", role }), true);
  });
}

test("admins cannot delete administrator or superadministrator accounts", () => {
  assert.equal(canDeleteUser(admin, { id: "admin-2", role: "ADMIN" }), false);
  assert.equal(canDeleteUser(admin, { id: "superadmin-2", role: "SUPERADMIN" }), false);
});

test("superadmins can delete ordinary users and administrators, but not superadmins", () => {
  assert.equal(canDeleteUser(superadmin, { id: "user-1", role: "CLIENT" }), true);
  assert.equal(canDeleteUser(superadmin, { id: "user-2", role: "SELLER" }), true);
  assert.equal(canDeleteUser(superadmin, { id: "admin-2", role: "ADMIN" }), true);
  assert.equal(canDeleteUser(superadmin, { id: "superadmin-2", role: "SUPERADMIN" }), false);
});

test("no actor can delete their own account", () => {
  assert.equal(canDeleteUser(admin, admin), false);
  assert.equal(canDeleteUser(superadmin, superadmin), false);
});
