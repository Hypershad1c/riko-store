export type CashOrderInput = {
  items: Array<{ productId: string; quantity: number }>;
  couponCode?: string;
  requirements?: string;
};

export type CreatedCashOrder = { id: string };

export async function placeCashOrder(input: CashOrderInput): Promise<CreatedCashOrder> {
  const response = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
      ? data.error
      : "Order could not be placed.";
    throw new Error(message);
  }

  const order = data && typeof data === "object" && "order" in data ? data.order : null;
  if (!order || typeof order !== "object" || !("id" in order) || typeof order.id !== "string") {
    throw new Error("Order could not be placed.");
  }

  return { id: order.id };
}
