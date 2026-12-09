import assert from "node:assert/strict";
import test from "node:test";
import { contrastRatio, getLightThemeColors } from "@/lib/theme-colors";

const liveTheme = {
  primaryColor: "#0091ff",
  primaryHover: "#ffbb00",
  textColor: "#ff000d",
  mutedColor: "#ffffff",
  borderColor: "#000000",
};

test("light mode normalizes low-contrast live colors without changing stored settings", () => {
  const colors = getLightThemeColors(liveTheme);
  assert.notEqual(colors.text, liveTheme.textColor);
  assert.notEqual(colors.muted, liveTheme.mutedColor);
  assert.notEqual(colors.border, liveTheme.borderColor);
  assert.notEqual(colors.primary, liveTheme.primaryColor);
  assert.notEqual(colors.primaryHover, liveTheme.primaryHover);
  assert.ok(contrastRatio(colors.primary, "#ffffff") >= 4.5);
  assert.ok(contrastRatio(colors.primaryHover, "#ffffff") >= 4.5);
  assert.ok(contrastRatio(colors.text, "#f4f7fb") >= 4.5);
  assert.ok(contrastRatio(colors.muted, "#f4f7fb") >= 4.5);
  assert.ok(contrastRatio(colors.border, "#f4f7fb") >= 1.08);
  assert.deepEqual(liveTheme, {
    primaryColor: "#0091ff",
    primaryHover: "#ffbb00",
    textColor: "#ff000d",
    mutedColor: "#ffffff",
    borderColor: "#000000",
  });
});

test("light mode keeps custom colors already inside the readable range", () => {
  const colors = getLightThemeColors({
    primaryColor: "#087f5b",
    primaryHover: "#066548",
    textColor: "#1e293b",
    mutedColor: "#536277",
    borderColor: "#d9e1ec",
  });
  assert.deepEqual(colors, {
    primary: "#087f5b",
    primaryHover: "#066548",
    text: "#1e293b",
    muted: "#536277",
    border: "#d9e1ec",
  });
});
