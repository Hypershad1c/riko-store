import assert from "node:assert/strict";
import test from "node:test";
import { placeCashOrder } from "@/lib/checkout-client";

const input = {
  items: [{ productId: "service-1", quantity: 2 }],
  couponCode: "SAVE10",
  requirements: "Use the blue palette.",
};

test("cash checkout posts the current order details and returns the created ID", async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl = "";
  let requestInit: RequestInit | undefined;
  globalThis.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
    requestUrl = String(url);
    requestInit = init;
    return Response.json({ order: { id: "order-123", status: "NOT_CONFIRMED", total: "20.00", currency: "USD" } }, { status: 201 });
  }) as typeof fetch;

  try {
    const order = await placeCashOrder(input);
    assert.equal(requestUrl, "/api/checkout");
    assert.equal(requestInit?.method, "POST");
    assert.equal(requestInit?.headers && (requestInit.headers as Record<string, string>)["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(String(requestInit?.body)), input);
    assert.deepEqual(order, { id: "order-123" });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("cash checkout surfaces API errors instead of reporting success", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => Response.json({ error: "One or more services in your bag are no longer available." }, { status: 409 })) as typeof fetch;

  try {
    await assert.rejects(placeCashOrder(input), {
      name: "Error",
      message: "One or more services in your bag are no longer available.",
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
