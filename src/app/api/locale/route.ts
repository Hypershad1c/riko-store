import { NextResponse } from "next/server";
import { isLocale } from "@/i18n/config";

export async function POST(request: Request) {
  const form = await request.formData();
  const locale = form.get("locale");
  const next = form.get("next");
  if (typeof locale !== "string" || !isLocale(locale)) {
    return NextResponse.json({ error: "Unsupported language." }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const candidate = new URL(typeof next === "string" ? next : "/", origin);
  const destination = candidate.origin === origin ? candidate : new URL("/", origin);
  const response = NextResponse.redirect(destination);
  response.cookies.set("NEXT_LOCALE", locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  });
  return response;
}
