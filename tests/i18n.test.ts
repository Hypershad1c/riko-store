import assert from "node:assert/strict";
import test from "node:test";
import ar from "@/i18n/messages/ar";
import en from "@/i18n/messages/en";
import fr from "@/i18n/messages/fr";

function translationKeys(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof child === "string" ? [path] : translationKeys(child, path);
  }).sort();
}

test("all locales provide the same non-empty translation keys", () => {
  const englishKeys = translationKeys(en);
  for (const [locale, dictionary] of [["fr", fr], ["ar", ar]] as const) {
    assert.deepEqual(translationKeys(dictionary), englishKeys, `${locale} translation keys differ from English`);
    assert.ok(translationKeys(dictionary).length > 0);
  }
});
