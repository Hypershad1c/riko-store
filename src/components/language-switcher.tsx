"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";

const labels: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  return <form action="/api/locale" method="post" className="flex items-center">
    <input type="hidden" name="next" value={pathname || "/"}/>
    <label className="sr-only" htmlFor="language">Language</label>
    <select id="language" name="locale" value={locale} onChange={(event) => event.currentTarget.form?.requestSubmit()} className="max-w-24 rounded-lg border border-white/20 bg-[var(--color-dark)] px-2 py-2 text-xs text-white" aria-label="Language">
      {(Object.keys(labels) as Locale[]).map((item) => <option key={item} value={item}>{labels[item]}</option>)}
    </select>
    <button className="sr-only" type="submit">Change language</button>
  </form>;
}
