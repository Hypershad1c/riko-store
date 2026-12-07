import { prisma } from "@/lib/prisma";
import type { CSSProperties } from "react";
import { databaseIsConfigured } from "@/lib/database";

export const defaultSettings = {
  storeName: "Studio",
  currency: "USD",
  primaryColor: "#059669",
  primaryHover: "#047857",
  darkColor: "#0f172a",
  textColor: "#1e293b",
  mutedColor: "#64748b",
  borderColor: "#e2e8f0",
};

const colorPattern = /^#[\da-f]{6}$/i;

export async function getStoreSettings() {
  if (!databaseIsConfigured()) return defaultSettings;
  try {
    const settings = await prisma.storeSettings.findUnique({ where: { id: "store" } });
    if (!settings) return defaultSettings;
    return {
      ...settings,
      primaryColor: colorPattern.test(settings.primaryColor) ? settings.primaryColor : defaultSettings.primaryColor,
      primaryHover: colorPattern.test(settings.primaryHover) ? settings.primaryHover : defaultSettings.primaryHover,
      darkColor: colorPattern.test(settings.darkColor) ? settings.darkColor : defaultSettings.darkColor,
      textColor: colorPattern.test(settings.textColor) ? settings.textColor : defaultSettings.textColor,
      mutedColor: colorPattern.test(settings.mutedColor) ? settings.mutedColor : defaultSettings.mutedColor,
      borderColor: colorPattern.test(settings.borderColor) ? settings.borderColor : defaultSettings.borderColor,
    };
  } catch {
    return defaultSettings;
  }
}

export function themeStyle(settings: typeof defaultSettings) {
  return {
    "--color-primary": settings.primaryColor,
    "--color-primary-hover": settings.primaryHover,
    "--color-dark-bg": settings.darkColor,
    "--color-ink": settings.textColor,
    "--color-muted": settings.mutedColor,
    "--color-border": settings.borderColor,
  } as CSSProperties;
}
