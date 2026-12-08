"use client";

import { useState } from "react";
import { cn, variants } from "@/lib/design-system";
import type { Dictionary } from "@/i18n/config";

interface NotificationTestingProps {
  dictionary: Dictionary;
}

export function NotificationTesting({ dictionary }: NotificationTestingProps) {
  const t = dictionary;
  const [testEmail, setTestEmail] = useState("");
  const [testSubject, setTestSubject] = useState("Test Notification");
  const [testHtml, setTestHtml] = useState("<p>This is a test notification email.</p>");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function sendTest() {
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/admin/notifications/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: testEmail, subject: testSubject, html: testHtml }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to send test email");
      setStatus("success");
      setMessage(t.dashboard.testEmailSent);
    } catch (error) {
      setStatus("error");
      setMessage(`${t.dashboard.testEmailFailed}: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5">
      <h2 className="font-semibold">{t.dashboard.notificationTesting}</h2>
      <p className="mt-2 text-sm text-[var(--color-muted)]">{t.dashboard.emailDeliveryStatus}</p>
      
      <div className="mt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">{t.common.email}</label>
          <input
            type="email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            placeholder="admin@example.com"
            className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Subject</label>
          <input
            type="text"
            value={testSubject}
            onChange={(e) => setTestSubject(e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">HTML Content</label>
          <textarea
            value={testHtml}
            onChange={(e) => setTestHtml(e.target.value)}
            rows={6}
            className="w-full rounded-xl border border-[var(--color-border)]/40 bg-transparent px-4 py-2.5 text-sm font-mono outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)]"
          />
        </div>
        
        <button
          onClick={sendTest}
          disabled={status === "loading" || !testEmail}
          className={cn(
            variants.button.primary,
            status === "loading" && "opacity-50 cursor-not-allowed"
          )}
        >
          {status === "loading" ? "Sending..." : t.dashboard.sendTestEmail}
        </button>
        
        {message && (
          <p className={cn(
            "text-sm",
            status === "success" ? "text-[var(--color-success)]" : "text-[var(--color-error)]"
          )}>
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
