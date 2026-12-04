import { prisma } from "@/lib/prisma";
import type { CSSProperties } from "react";
import { databaseIsConfigured } from "@/lib/database";

export const defaultSettings = {
  storeName: "Studio",
  currency: "USD",
  primaryColor: "#0466C8",
  primaryHover: "#0353A4",
  darkColor: "#001845",
  textColor: "#33415C",
  mutedColor: "#5C677D",
  borderColor: "#979DAC",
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
    "--color-dark": settings.darkColor,
    "--color-ink": settings.textColor,
    "--color-muted": settings.mutedColor,
    "--color-border": settings.borderColor,
  } as CSSProperties;
}
