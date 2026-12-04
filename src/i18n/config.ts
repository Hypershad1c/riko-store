import { cookies } from "next/headers";
import en from "@/i18n/messages/en";

export const supportedLocales = ["en"] as const;
export type Locale = (typeof supportedLocales)[number];
export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = { en };
const rtlLocales = new Set(["ar", "fa", "he", "ur"]);

export async function getLocale(): Promise<Locale> {
  const candidate = (await cookies()).get("NEXT_LOCALE")?.value;
  return supportedLocales.find((locale) => locale === candidate) ?? "en";
}

export function getDirection(locale: string): "ltr" | "rtl" {
  return rtlLocales.has(locale) ? "rtl" : "ltr";
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
