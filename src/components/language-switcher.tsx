"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/design-system";

const labels: Record<Locale, string> = { en: "English", fr: "Français", ar: "العربية" };
const localeFlags: Record<Locale, string> = { en: "🇺🇸", fr: "🇫🇷", ar: "🇸🇦" };

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <form action="/api/locale" method="post" className="relative">
      <input type="hidden" name="next" value={pathname || "/"} />

      <label className="sr-only" htmlFor="language-select">
        Language
      </label>

      <div className="relative">
        <button
          type="button"
          id="language-trigger"
          onClick={() => setOpen(!open)}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium",
            "transition-all duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
            "bg-surface border border-border/20 text-ink hover:bg-primary/5 hover:border-primary/30"
          )}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label="Select language"
        >
          <span className="text-base" aria-hidden="true">
            {localeFlags[locale]}
          </span>
          <span className="hidden sm:inline">{labels[locale]}</span>
          <svg
            className={cn("size-4 flex-shrink-0 transition-transform", open && "rotate-180")}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>

        {open && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <ul
              id="language-options"
              role="listbox"
              aria-labelledby="language-trigger"
              className="absolute right-0 z-50 mt-2 min-w-[140px] rounded-xl border border-border/20 bg-surface py-2 shadow-xl shadow-black/10 animate-in fade-in-0 zoom-in-95 duration-200"
            >
              {(Object.keys(labels) as Locale[]).map((item) => (
                <li key={item}>
                  <button
                    type="submit"
                    name="locale"
                    value={item}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium",
                      "transition-colors",
                      "focus-visible:outline-none focus-visible:bg-primary/10",
                      locale === item
                        ? "text-primary"
                        : "text-ink hover:bg-primary/5"
                    )}
                    role="option"
                    aria-selected={locale === item}
                  >
                    <span className="text-base" aria-hidden="true">
                      {localeFlags[item]}
                    </span>
                    <span>{labels[item]}</span>
                    {locale === item && (
                      <svg className="ml-auto size-4 text-primary" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </form>
  );
}