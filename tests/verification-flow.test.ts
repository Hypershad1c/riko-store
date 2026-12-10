import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

const root = process.cwd();

test("verification emails lead to a confirmation flow and GET does not consume tokens", async () => {
  const [registration, verificationRoute, verificationPage] = await Promise.all([
    readFile(join(root, "src", "app", "api", "auth", "register", "route.ts"), "utf8"),
    readFile(join(root, "src", "app", "api", "auth", "verify-email", "route.ts"), "utf8"),
    readFile(join(root, "src", "app", "(auth)", "verify-email", "page.tsx"), "utf8"),
  ]);

  assert.equal((registration.match(/actionLink\("\/api\/auth\/verify-email", token\)/g) ?? []).length, 2);
  assert.match(verificationRoute, /export async function GET\(/);
  assert.match(verificationRoute, /export async function POST\(/);

  const getHandler = verificationRoute.match(/export async function GET\([\s\S]*?(?=export async function POST\()/)?.[0];
  assert.ok(getHandler, "GET verification handler should exist");
  assert.doesNotMatch(getHandler, /user\.update|verificationToken\.deleteMany|writeAudit/);
  assert.match(verificationPage, /action="\/api\/auth\/verify-email" method="post"/);
  assert.match(verificationPage, /name="token" value=\{token\}/);
});
