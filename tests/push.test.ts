import test from "node:test";
import assert from "node:assert/strict";
import { encodePushNotice, orderCreatedNotice, orderUpdatedNotice, staffMessageNotice, supportReplyNotice } from "../src/lib/push";

test("push payloads are bounded and internal-only", () => {
  const payload = JSON.parse(encodePushNotice({ title: "x".repeat(100), body: "y".repeat(300), url: "//evil.example/path" }));
  assert.equal(payload.title.length, 80);
  assert.equal(payload.body.length, 180);
  assert.equal(payload.url, "/");
});

test("order and message notification links stay within the application", () => {
  for (const notice of [orderCreatedNotice("order/1"), orderUpdatedNotice("order/1", { statusChanged: true, paidChanged: false, paid: false }), supportReplyNotice("order/1"), staffMessageNotice("order/1")]) {
    assert.ok(notice.url.startsWith("/"));
    assert.ok(!notice.url.startsWith("//"));
    assert.ok(!notice.body.includes("order/1"));
  }
});
