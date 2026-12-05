import { cookies } from "next/headers";
import en from "@/i18n/messages/en";
import fr from "@/i18n/messages/fr";
import ar from "@/i18n/messages/ar";

export const supportedLocales = ["en", "fr", "ar"] as const;
export type Locale = (typeof supportedLocales)[number];
type StringTree<T> = { [K in keyof T]: T[K] extends string ? string : StringTree<T[K]> };
export type Dictionary = StringTree<typeof en>;

const dictionaries: Record<Locale, Dictionary> = { en, fr, ar };
const rtlLocales = new Set(["ar", "fa", "he", "ur"]);

export async function getLocale(): Promise<Locale> {
  const candidate = (await cookies()).get("NEXT_LOCALE")?.value;
  return supportedLocales.find((locale) => locale === candidate) ?? "en";
}

export function isLocale(value: string | null): value is Locale {
  return supportedLocales.some((locale) => locale === value);
}

export function getDirection(locale: string): "ltr" | "rtl" {
  return rtlLocales.has(locale) ? "rtl" : "ltr";
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
