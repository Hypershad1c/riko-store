"use client";

import { useEffect, useState } from "react";
import { cn, animations, variants, designTokens } from "@/lib/design-system";
import type { Dictionary } from "@/i18n/config";

type ActivityEvent =
  | { type: "status_change"; id: string; createdAt: string; actor: string | null; actorRole: string | null; before: string | null; after: string | null; orderStatus: string | null }
  | { type: "payment_change"; id: string; createdAt: string; actor: string | null; actorRole: string | null; before: boolean | null; after: boolean | null }
  | { type: "message"; id: string; createdAt: string; sender: string | null; body: string }
  | { type: "file_upload"; id: string; createdAt: string; fileName: string; fileFormat: string; fileSize: number; orderItemId: string }
  | { type: "review"; id: string; createdAt: string; reviewer: string | null; rating: number; body: string | null; productId: string; orderItemId: string }
  | { type: "order_created"; id: string; createdAt: string; total: number; currency: string; items: string[] };

interface OrderActivityTimelineProps {
  orderId: string;
  dictionary: Dictionary;
  locale: string;
}

export function OrderActivityTimeline({ orderId, dictionary, locale }: OrderActivityTimelineProps) {
  const t = dictionary;
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchActivity() {
      try {
        const response = await fetch(`/api/orders/${orderId}/activity`);
        if (!response.ok) {
          throw new Error("Failed to fetch activity");
        }
        const data = await response.json();
        setEvents(data.events || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load activity");
      } finally {
        setLoading(false);
      }
    }
    fetchActivity();
  }, [orderId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusLabel = (status: string | null) => {
    if (!status) return "-";
    return ({
      NOT_CONFIRMED: t.order.notConfirmed,
      CONFIRMED: t.order.confirmed,
      DELIVERED: t.order.delivered,
      REFUSE_DELIVERY: t.order.refuseDelivery,
      CANCELLED: t.order.cancelled,
    } as Record<string, string>)[status] || status;
  };

  const getEventIcon = (type: ActivityEvent["type"]) => {
    switch (type) {
      case "status_change":
        return (
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        );
      case "payment_change":
        return (
          <svg className="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case "message":
        return (
          <svg className="w-5 h-5 text-info" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h4m4 0h4m-8 4h4m-4-4l-4 4m4-4l4 4" />
          </svg>
        );
      case "file_upload":
        return (
          <svg className="w-5 h-5 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        );
      case "review":
        return (
          <svg className="w-5 h-5 text-gold" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        );
      case "order_created":
        return (
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        );
    }
  };

  const getEventColor = (type: ActivityEvent["type"]) => {
    switch (type) {
      case "status_change": return "border-primary/30 bg-primary/5";
      case "payment_change": return "border-success/30 bg-success/5";
      case "message": return "border-info/30 bg-info/5";
      case "file_upload": return "border-warning/30 bg-warning/5";
      case "review": return "border-gold/30 bg-gold/5";
      case "order_created": return "border-primary/30 bg-primary/5";
    }
  };

  const renderEventContent = (event: ActivityEvent) => {
    switch (event.type) {
      case "status_change": {
        const beforeLabel = event.before ? getStatusLabel(event.before) : t.dashboard.notSet;
        const afterLabel = event.after ? getStatusLabel(event.after) : t.dashboard.notSet;
        return (
          <div className="space-y-2">
            <p className="text-sm text-ink">
              <span className="font-medium">{event.actor}</span> {t.dashboard.changedStatusFrom} <span className="font-medium">{beforeLabel}</span> {t.dashboard.to} <span className="font-medium">{afterLabel}</span>
            </p>
            {event.actorRole && (
              <p className="text-xs text-muted">{t.dashboard.actionBy}: <span className="capitalize">{event.actorRole.toLowerCase()}</span></p>
            )}
          </div>
        );
      }
      case "payment_change": {
        const beforeLabel = event.before !== null ? (event.before ? t.order.paid : t.order.unpaid) : t.dashboard.notSet;
        const afterLabel = event.after !== null ? (event.after ? t.order.paid : t.order.unpaid) : t.dashboard.notSet;
        return (
          <div className="space-y-2">
            <p className="text-sm text-ink">
              <span className="font-medium">{event.actor}</span> {t.dashboard.changedPaymentFrom} <span className="font-medium">{beforeLabel}</span> {t.dashboard.to} <span className="font-medium">{afterLabel}</span>
            </p>
            {event.actorRole && (
              <p className="text-xs text-muted">{t.dashboard.actionBy}: <span className="capitalize">{event.actorRole.toLowerCase()}</span></p>
            )}
          </div>
        );
      }
      case "message": {
        return (
          <div className="space-y-2">
            <p className="text-sm font-medium text-ink">{event.sender}</p>
            <p className="text-sm text-muted bg-surface-elevated p-3 rounded-lg">{event.body}</p>
          </div>
        );
      }
      case "file_upload": {
        const formatSize = (bytes: number) => {
          if (bytes < 1024) return bytes + " B";
          if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
          return (bytes / (1024 * 1024)).toFixed(1) + " MB";
        };
        return (
          <div className="space-y-2">
            <p className="text-sm text-ink">
              <span className="font-medium">{t.dashboard.fileUploaded}</span>: <span className="font-medium">{event.fileName}</span>
            </p>
            <p className="text-xs text-muted">
              {event.fileFormat.toUpperCase()} · {formatSize(event.fileSize)}
            </p>
          </div>
        );
      }
      case "review": {
        const stars = "★".repeat(event.rating) + "☆".repeat(5 - event.rating);
        return (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-ink">{event.reviewer}</span>
              <span className="text-gold text-sm">{stars}</span>
              <span className="text-xs text-muted">({event.rating}/5)</span>
            </div>
            {event.body && (
              <p className="text-sm text-muted bg-surface-elevated p-3 rounded-lg">{event.body}</p>
            )}
          </div>
        );
      }
      case "order_created": {
        return (
          <div className="space-y-2">
            <p className="text-sm text-ink">{t.dashboard.orderPlaced}</p>
            <p className="text-sm font-semibold text-primary">{t.common.total}: {event.total.toFixed(2)} {event.currency}</p>
            <p className="text-xs text-muted">{event.items.join(", ")}</p>
          </div>
        );
      }
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-4 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-border/30 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 bg-border/30 rounded" />
              <div className="h-4 w-1/2 bg-border/30 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-error/30 bg-error/5 p-6 text-center">
        <svg className="mx-auto h-10 w-10 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <p className="mt-3 text-sm text-error">{error}</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-border/40 bg-surface p-8 text-center">
        <svg className="mx-auto h-12 w-12 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
        <p className="mt-3 text-sm text-muted">{t.dashboard.noActivity}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4" role="list" aria-label={t.dashboard.activityTimeline}>
      {events.map((event, index) => (
        <article
          key={event.id}
          className={cn(
            "relative flex gap-4 animate-fade-in",
            getEventColor(event.type),
            "rounded-2xl border p-4",
            animations.classes.slideUp + " " + (animations.stagger as Record<number, string>)[index % 10]
          )}
          role="listitem"
        >
          <div className="relative flex shrink-0 flex-col items-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 dark:bg-gray-800/80 border border-border/30 shadow-sm">
              {getEventIcon(event.type)}
            </div>
            {index < events.length - 1 && (
              <div className="hidden lg:block my-2 w-px h-full bg-border/20" />
            )}
            <div className="hidden lg:block mt-1 text-[10px] text-muted uppercase tracking-wider">
              {formatDate(event.createdAt).split(",")[0]}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                {renderEventContent(event)}
              </div>
              <time className="shrink-0 text-xs text-muted whitespace-nowrap" dateTime={event.createdAt}>
                {formatDate(event.createdAt)}
              </time>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
