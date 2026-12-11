"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type Copy = {
  title: string; description: string; install: string; installed: string; iosHint: string; androidHint: string;
  notifications: string; customerHint: string; staffHint: string; enable: string; disable: string; enabled: string;
  unsupported: string; notConfigured: string; permissionDenied: string; genericError: string; working: string;
};

function decodeVapidKey(value: string) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (character) => character.charCodeAt(0));
}

export function PwaSettings({ copy, staff = false }: { copy: Copy; staff?: boolean }) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const supportsPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    const stateFrame = window.requestAnimationFrame(() => {
      setStandalone(isStandalone);
      setIos(isIosDevice);
      setPushSupported(supportsPush);
    });
    const installHandler = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const installedHandler = () => { setStandalone(true); setInstallPrompt(null); };
    window.addEventListener("beforeinstallprompt", installHandler);
    window.addEventListener("appinstalled", installedHandler);

    if (supportsPush) {
      void fetch("/api/account/push-subscriptions", { cache: "no-store" }).then(async (response) => {
        if (!response.ok) return null;
        return response.json() as Promise<{ publicKey: string | null }>;
      }).then(async (data) => {
        if (!data?.publicKey) return;
        setPublicKey(data.publicKey);
        const registration = await navigator.serviceWorker.ready;
        setSubscription(await registration.pushManager.getSubscription());
      }).catch(() => setMessage(copy.genericError));
    }
    return () => {
      window.cancelAnimationFrame(stateFrame);
      window.removeEventListener("beforeinstallprompt", installHandler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, [copy.genericError]);

  async function install() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === "accepted") setInstallPrompt(null);
  }

  async function enablePush() {
    setBusy(true); setMessage("");
    try {
      if (!publicKey) throw new Error("not-configured");
      if (ios && !standalone) throw new Error("install-first");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("permission-denied");
      const registration = await navigator.serviceWorker.ready;
      const nextSubscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeVapidKey(publicKey) });
      const response = await fetch("/api/account/push-subscriptions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextSubscription.toJSON()),
      });
      if (!response.ok) throw new Error((await response.json().catch(() => null))?.error || copy.genericError);
      setSubscription(nextSubscription);
      setMessage(copy.enabled);
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      setMessage(reason === "not-configured" ? copy.notConfigured : reason === "permission-denied" ? copy.permissionDenied : reason === "install-first" ? copy.iosHint : reason || copy.genericError);
    } finally { setBusy(false); }
  }

  async function disablePush() {
    if (!subscription) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/account/push-subscriptions", {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: subscription.endpoint }),
      });
      if (!response.ok) throw new Error(copy.genericError);
      await subscription.unsubscribe();
      setSubscription(null);
    } catch { setMessage(copy.genericError); }
    finally { setBusy(false); }
  }

  return (
    <section className="account-info-card mt-4 rounded-2xl border bg-surface p-6" aria-labelledby="pwa-settings-title">
      <h2 id="pwa-settings-title" className="font-semibold text-ink">{copy.title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{copy.description}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {!standalone && installPrompt && <button type="button" onClick={() => void install()} className="account-action">{copy.install}</button>}
        {!standalone && <p className="text-sm leading-6 text-muted">{ios ? copy.iosHint : copy.androidHint}</p>}
        {standalone && <p className="text-sm font-medium text-primary">{copy.installed}</p>}
      </div>
      <div className="mt-6 border-t border-border pt-5">
        <h3 className="font-semibold text-ink">{copy.notifications}</h3>
        <p className="mt-2 text-sm leading-6 text-muted">{staff ? copy.staffHint : copy.customerHint}</p>
        {!pushSupported && <p className="mt-3 text-sm text-muted">{copy.unsupported}</p>}
        {pushSupported && !publicKey && <p className="mt-3 text-sm text-muted">{copy.notConfigured}</p>}
        {pushSupported && publicKey && <button type="button" disabled={busy} onClick={() => void (subscription ? disablePush() : enablePush())} className="account-action mt-3 disabled:cursor-not-allowed disabled:opacity-60">{busy ? copy.working : subscription ? copy.disable : copy.enable}</button>}
        {message && <p className="mt-3 text-sm text-muted" role="status">{message}</p>}
      </div>
    </section>
  );
}
