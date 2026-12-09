"use client";

import { FormEvent, useState } from "react";
import { PageHeading } from "@/components/dashboard-shell";
import { cn } from "@/lib/design-system";
import { getLightThemeColors } from "@/lib/theme-colors";
import type { Dictionary } from "@/i18n/config";

type Settings = { storeName: string; currency: string; primaryColor: string; primaryHover: string; darkColor: string; textColor: string; mutedColor: string; borderColor: string };
const colorFields: Array<[keyof Settings, string]> = [["primaryColor", "Primary"], ["primaryHover", "Primary hover"], ["darkColor", "Header and footer"], ["textColor", "Main text"], ["mutedColor", "Secondary text"], ["borderColor", "Borders"]];

export function SettingsForm({ initial, dictionary }: { initial: Settings; dictionary: Dictionary }) {
  const t = dictionary;
  const [settings, setSettings] = useState(initial);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const lightColors = getLightThemeColors(settings);

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(settings)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? t.dashboard.savingSettings);
      setSettings(data.settings);
      setMessage(t.dashboard.settingsSaved);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.dashboard.savingSettings);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeading title={t.dashboard.settingsTitle} description={t.dashboard.settingsDescription} />
      <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="rounded-2xl border border-border/25 bg-surface p-6 animate-fade-in">
          <h2 className="text-lg font-bold text-ink">{t.dashboard.storeIdentity}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label={t.dashboard.storeName}>
              <input required minLength={2} maxLength={80} value={settings.storeName} onChange={(event) => setSettings({ ...settings, storeName: event.target.value })} className="input-default" />
            </Field>
            <Field label={t.dashboard.currencyCode}>
              <input required maxLength={3} minLength={3} value={settings.currency} onChange={(event) => setSettings({ ...settings, currency: event.target.value.toUpperCase() })} className="input-default" />
            </Field>
          </div>
          <p className="mt-2 text-xs text-muted">{t.dashboard.currencyHint}</p>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-primary">{t.dashboard.themeColors}</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{t.dashboard.lightThemeContrastHint}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {colorFields.map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-3 rounded-xl border border-border/25 p-3 text-sm font-medium">
                <span>{label}<code className="mt-1 block text-xs text-muted">{settings[key as keyof Settings]}</code></span>
                <input type="color" aria-label={label} value={settings[key as keyof Settings]} onChange={(event) => setSettings({ ...settings, [key]: event.target.value })} className="size-11 cursor-pointer rounded-lg border-0 bg-transparent" />
              </label>
            ))}
          </div>
          {error && <div className="mt-5"><Notice kind="error">{error}</Notice></div>}
          {message && <div className="mt-5"><Notice>{message}</Notice></div>}
          <button disabled={busy} className="mt-6 w-full rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-all hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/30 disabled:opacity-60 disabled:cursor-not-allowed">
            {busy ? t.dashboard.savingSettings : t.dashboard.saveSettings}
          </button>
        </section>
        <aside className="h-fit rounded-2xl border border-border/25 bg-surface p-5 animate-fade-in stagger-1">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">{t.dashboard.preview}</p>
          <h2 className="mt-4 text-xl font-bold" style={{ color: lightColors.text }}>{settings.storeName}</h2>
          <p className="mt-2 text-sm" style={{ color: lightColors.muted }}>{t.dashboard.sampleServiceCard}</p>
          <div className="mt-5 rounded-2xl border p-4" style={{ borderColor: lightColors.border, backgroundColor: "#f4f7fb" }}>
            <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold text-white" style={{ background: lightColors.primary }}>{t.dashboard.sampleServiceName}</span>
            <h3 className="mt-4 font-semibold" style={{ color: lightColors.text }}>{t.dashboard.sampleServiceName}</h3>
            <p className="mt-1 text-xs" style={{ color: lightColors.muted }}>{t.dashboard.sampleServiceDelivery}</p>
            <button type="button" className="mt-4 rounded-lg px-4 py-2 text-sm font-semibold text-white" style={{ background: lightColors.primary }}>
              {t.dashboard.primaryAction}
            </button>
          </div>
        </aside>
      </form>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-ink">
      {label}
      <span className="mt-1.5 block">
        {children}
      </span>
    </label>
  );
}

function Notice({ children, kind = "success" }: { children: React.ReactNode; kind?: "success" | "error" }) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-3 py-2 text-sm",
        kind === "error"
          ? "bg-error/10 border border-error/20 text-error"
          : "bg-success/10 border border-success/20 text-success"
      )}
    >
      {children}
    </p>
  );
}
