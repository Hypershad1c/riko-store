"use client";

import { rowsToCsv } from "@/lib/dashboard-quality";

export function ReportCsvExport({ rows, filename, label, description }: {
  rows: string[][];
  filename: string;
  label: string;
  description: string;
}) {
  function download() {
    const blob = new Blob([rowsToCsv(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-6 rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-[var(--color-ink)]">{label}</h3>
          <p className="text-sm text-[var(--color-muted)]">{description}</p>
        </div>
        <button
          type="button"
          onClick={download}
          className="rounded-xl border border-[var(--color-border)]/40 px-5 py-2.5 font-semibold text-[var(--color-muted)] transition hover:text-[var(--color-ink)] hover:border-[var(--color-primary)]"
        >
          {label}
        </button>
      </div>
    </div>
  );
}
