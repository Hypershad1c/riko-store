import { ZodError } from "zod";

export function apiError(error: unknown) {
  if (error instanceof ZodError) return Response.json({ error: error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  if (error instanceof Error && error.message === "Invalid request origin") return Response.json({ error: "Invalid request origin" }, { status: 403 });
  if (error instanceof Error && error.message === "RATE_LIMITED") return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  console.error(error);
  return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
