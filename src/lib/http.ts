import { ZodError } from "zod";

export function apiError(error: unknown) {
  if (error instanceof ZodError) return Response.json({ error: error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  if (error instanceof Error && error.message === "Invalid request origin") return Response.json({ error: "Invalid request origin" }, { status: 403 });
  if (error instanceof Error && error.message === "UNAUTHENTICATED") return Response.json({ error: "Sign in is required." }, { status: 401 });
  if (error instanceof Error && error.message === "FORBIDDEN") return Response.json({ error: "You do not have permission to do that." }, { status: 403 });
  if (error instanceof Error && error.message === "NOT_FOUND") return Response.json({ error: "The requested item was not found." }, { status: 404 });
  if (error instanceof Error && error.message === "CONFLICT") return Response.json({ error: "This item has changed or already exists." }, { status: 409 });
  if (error instanceof Error && error.message === "CART_UNAVAILABLE") return Response.json({ error: "One or more services in your bag are no longer available. Refresh your bag and try again." }, { status: 409 });
  if (error instanceof Error && error.message === "COUPON_INVALID") return Response.json({ error: "That coupon code is invalid or inactive." }, { status: 400 });
  if (error instanceof Error && error.message === "COUPON_EXPIRED") return Response.json({ error: "That coupon code has expired." }, { status: 400 });
  if (error instanceof Error && error.message === "COUPON_USED") return Response.json({ error: "You have already used that coupon code." }, { status: 400 });
  if (error instanceof Error && error.message === "COUPON_EXHAUSTED") return Response.json({ error: "That coupon has reached its usage limit." }, { status: 400 });
  if (error instanceof Error && error.message === "COUPON_INAPPLICABLE") return Response.json({ error: "That coupon does not apply to the services in your bag." }, { status: 400 });
  if (error instanceof Error && error.message === "RATE_LIMITED") return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  console.error(error);
  return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
