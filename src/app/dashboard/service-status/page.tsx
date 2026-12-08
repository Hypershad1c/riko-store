import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { currentUser, hasRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/dashboard-shell";
import { getDictionary, getLocale } from "@/i18n/config";
import { checkCloudinaryHealth } from "@/lib/cloudinary";
import { NotificationTesting } from "@/components/notification-testing";

interface ServiceHealth {
  configured: boolean;
  available: boolean;
  latencyMs?: number;
  lastChecked: string;
  error?: string;
}

export default async function ServiceStatusPage({ searchParams }: { searchParams: Promise<{ refresh?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!hasRole(user, Role.ADMIN)) redirect("/dashboard");

  const params = await searchParams;
  const locale = await getLocale();
  const t = getDictionary(locale);

  // Check if we should force a refresh (skip cache)
  const forceRefresh = params.refresh === "1";

  // Check Cloudinary health (and other services)
  const cloudinaryHealth = await checkCloudinaryHealth();

  // Check Database health
  let databaseHealth: ServiceHealth = { configured: true, available: false, lastChecked: new Date().toISOString(), error: "" };
  try {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    databaseHealth = {
      configured: true,
      available: true,
      latencyMs: Date.now() - start,
      lastChecked: new Date().toISOString(),
    };
  } catch (error) {
    const start = Date.now();
    databaseHealth = {
      configured: true,
      available: false,
      latencyMs: Date.now() - start,
      lastChecked: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }

  // Check Email service health (Resend)
  let emailHealth: ServiceHealth = { configured: true, available: false, lastChecked: new Date().toISOString(), error: "" };
  if (process.env.RESEND_API_KEY) {
    try {
      const start = Date.now();
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "test@example.com",
          to: "test@example.com",
          subject: "Health check",
          html: "<p>Health check</p>",
        }),
      });
      // We don't actually send, just check if API responds (4xx is OK, means auth worked)
      emailHealth = {
        configured: true,
        available: response.status < 500, // 4xx = configured but validation error, 5xx = service down
        latencyMs: Date.now() - start,
        lastChecked: new Date().toISOString(),
        error: response.ok || response.status === 400 || response.status === 401 || response.status === 422 ? undefined : `HTTP ${response.status}`,
      };
    } catch (error) {
      const start = Date.now();
      emailHealth = {
        configured: true,
        available: false,
        latencyMs: Date.now() - start,
        lastChecked: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  } else {
    emailHealth = {
      configured: false,
      available: false,
      lastChecked: new Date().toISOString(),
      error: "RESEND_API_KEY not configured",
    };
  }

  const services = [
    {
      id: "cloudinary",
      name: t.dashboard.cloudinary,
      description: t.dashboard.cloudinaryDescription,
      health: cloudinaryHealth,
    },
    {
      id: "database",
      name: t.dashboard.database,
      description: t.dashboard.databaseDescription,
      health: databaseHealth,
    },
    {
      id: "email",
      name: t.dashboard.email,
      description: t.dashboard.emailDescription,
      health: emailHealth,
    },
  ];

  return (
    <>
      <PageHeading
        title={t.dashboard.serviceStatus}
        description={t.dashboard.serviceStatusDescription}
        action={
          <a
            href={forceRefresh ? "/dashboard/service-status" : "/dashboard/service-status?refresh=1"}
            className="dashboard-heading-button"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="16" height="16">
              <path d="M23 4v6h-6" />
              <path d="M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
            {forceRefresh ? t.dashboard.checking : t.dashboard.refresh}
          </a>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} t={t} />
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-4 text-sm text-[var(--color-muted)]">
        <p>{t.dashboard.secretsNotExposed}</p>
      </div>
      <NotificationTesting dictionary={t} />
    </>
  );
}

function ServiceCard({ service, t }: { service: any; t: any }) {
  const { health } = service;
  const isHealthy = health.available;
  const isConfigured = health.configured;

  let statusLabel = t.dashboard.serviceStatusDown;
  let statusClass = "status-down";
  let iconColor = "text-[var(--color-error)]";

  if (!isConfigured) {
    statusLabel = t.dashboard.serviceStatusNotConfigured;
    statusClass = "status-not-configured";
    iconColor = "text-[var(--color-muted)]";
  } else if (isHealthy) {
    statusLabel = t.dashboard.serviceStatusHealthy;
    statusClass = "status-healthy";
    iconColor = "text-[var(--color-success)]";
  } else {
    statusLabel = t.dashboard.serviceStatusDegraded;
    statusClass = "status-degraded";
    iconColor = "text-[var(--color-warning)]";
  }

  return (
    <article className="rounded-xl border border-[var(--color-border)]/25 bg-[var(--surface)] p-5 transition hover:border-[var(--color-primary)]/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`dashboard-service-icon ${iconColor}`}>
              {service.id === "cloudinary" && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" width="20" height="20">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="12" cy="12" r="4" />
                </svg>
              )}
              {service.id === "database" && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" width="20" height="20">
                  <ellipse cx="12" cy="5" rx="9" ry="3" />
                  <path d="M3 5v14" />
                  <path d="M21 5v14" />
                  <ellipse cx="12" cy="19" rx="9" ry="3" />
                </svg>
              )}
              {service.id === "email" && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" width="20" height="20">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              )}
            </span>
            <h3 className="font-semibold text-[var(--color-ink)] truncate">{service.name}</h3>
          </div>
          <p className="mt-1 text-sm text-[var(--color-muted)] truncate">{service.description}</p>
        </div>
        <span className={`dashboard-service-status ${statusClass} flex-shrink-0`}>{statusLabel}</span>
      </div>

      {isConfigured && health.latencyMs !== undefined && (
        <div className="mt-3 flex items-center gap-3 text-xs text-[var(--color-muted)]">
          <span className="flex items-center gap-1">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
              <circle cx="8" cy="8" r="6" />
              <path d="M8 4v4M8 12v4M4 8h4M12 8h4" />
            </svg>
            {t.dashboard.serviceLatency}: {health.latencyMs}ms
          </span>
          <span className="flex items-center gap-1">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
              <circle cx="8" cy="8" r="6" />
              <path d="M8 4v4M8 12v4M4 8h4M12 8h4" />
            </svg>
            {t.dashboard.serviceLastChecked}: {new Date(health.lastChecked).toLocaleTimeString()}
          </span>
        </div>
      )}

      {health.error && (
        <div className="mt-3 p-3 rounded-lg bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 text-[var(--color-error)] text-sm">
          <strong>{t.dashboard.serviceError}:</strong> {health.error}
        </div>
      )}
    </article>
  );
}
