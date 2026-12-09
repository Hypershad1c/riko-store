export type StoreThemeColors = {
  primaryColor: string;
  primaryHover: string;
  textColor: string;
  mutedColor: string;
  borderColor: string;
};

export type LightThemeColors = {
  primary: string;
  primaryHover: string;
  text: string;
  muted: string;
  border: string;
};

const LIGHT_BACKGROUND = "#f4f7fb";
const LIGHT_TEXT_FALLBACK = "#182230";
const LIGHT_MUTED_FALLBACK = "#59687c";
const LIGHT_BORDER_FALLBACK = "#d9e1ec";
const PRIMARY_FALLBACK = "#087f5b";
const PRIMARY_HOVER_FALLBACK = "#066548";

function channels(hex: string): [number, number, number] {
  const value = hex.slice(1);
  return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16)) as [number, number, number];
}

function luminance(hex: string): number {
  const linear = channels(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(first: string, second: string): number {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function chroma(hex: string): number {
  const values = channels(hex);
  return Math.max(...values) - Math.min(...values);
}

function ensureWhiteTextContrast(color: string, fallback: string): string {
  if (contrastRatio(color, "#ffffff") >= 4.5) return color;
  const original = channels(color);
  for (let factor = 0.96; factor >= 0.2; factor -= 0.04) {
    const candidate = `#${original.map((channel) => Math.round(channel * factor).toString(16).padStart(2, "0")).join("")}`;
    if (contrastRatio(candidate, "#ffffff") >= 4.5) return candidate;
  }
  return fallback;
}

export function getLightThemeColors(settings: StoreThemeColors): LightThemeColors {
  const textIsReadable = contrastRatio(settings.textColor, LIGHT_BACKGROUND) >= 4.5 && chroma(settings.textColor) <= 56;
  const mutedIsReadable = contrastRatio(settings.mutedColor, LIGHT_BACKGROUND) >= 4.5 && chroma(settings.mutedColor) <= 72;
  const borderContrast = contrastRatio(settings.borderColor, LIGHT_BACKGROUND);
  const borderIsSubtle = borderContrast >= 1.08 && borderContrast <= 1.8;

  return {
    primary: ensureWhiteTextContrast(settings.primaryColor, PRIMARY_FALLBACK),
    primaryHover: ensureWhiteTextContrast(settings.primaryHover, PRIMARY_HOVER_FALLBACK),
    text: textIsReadable ? settings.textColor : LIGHT_TEXT_FALLBACK,
    muted: mutedIsReadable ? settings.mutedColor : LIGHT_MUTED_FALLBACK,
    border: borderIsSubtle ? settings.borderColor : LIGHT_BORDER_FALLBACK,
  };
}
