import { prisma } from "@/lib/prisma";
import type { CSSProperties } from "react";
import { databaseIsConfigured } from "@/lib/database";
import { getLightThemeColors } from "@/lib/theme-colors";

export const defaultSettings = {
  storeName: "Studio",
  currency: "USD",
  primaryColor: "#087f5b",
  primaryHover: "#066548",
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
  const lightColors = getLightThemeColors(settings);
  return {
    "--store-primary": settings.primaryColor,
    "--store-primary-hover": settings.primaryHover,
    "--store-primary-light": lightColors.primary,
    "--store-primary-hover-light": lightColors.primaryHover,
    "--store-dark": settings.darkColor,
    "--store-text": settings.textColor,
    "--store-muted": settings.mutedColor,
    "--store-border": settings.borderColor,
    "--store-text-light": lightColors.text,
    "--store-muted-light": lightColors.muted,
    "--store-border-light": lightColors.border,
  } as CSSProperties;
}
